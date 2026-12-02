import {
  createSessionLifecycle
} from "./session-lifecycle.js";

import {
  auth
} from "./firebase.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  verifyPageAccess
} from "./page-access.js";

import {
  handleProtectedNavigation
} from "./protected-navigation.js";

import {
  createSessionGuardUI
} from "./session-guard-ui.js";

export async function startProtectedPage({
  page,
  initialize,
  cleanup
}) {

  const lifecycle =
    createSessionLifecycle();

  const ui = createSessionGuardUI();

  ui.lock();

  let stopped = false;
  let started = false;
  let unsubscribe = null;
  let timer = null;
  let checking = false;

  async function stop(reason) {

    if(stopped) return;

    stopped = true;

    ui.lock(reason);

    clearInterval(timer);

    unsubscribe?.();

    try {

      await lifecycle.close();
      await cleanup?.();

    } finally {

      if(started) {

        location.replace("../auth/login.html");

      } else {

        handleProtectedNavigation({
          allowed:false,
          reason
        });

      }

    }

  }

  const access = await verifyPageAccess(page);

  if(!access.allowed) {

    await stop(access.reason);
    return;

  }

  const uid = access.uid;

  unsubscribe = onAuthStateChanged(
    auth,
    user=>{

      if(user?.uid !== uid) {

        void stop("SESSION_CHANGED");

      }

    }
  );

  try {

    if(
      stopped ||
      auth.currentUser?.uid !== uid
    ) {

      await stop("SESSION_CHANGED");
      return;

    }

    started = true;

    await initialize({
      uid,
      lifecycle,
      signal:lifecycle.signal
    });

    if(
      stopped ||
      auth.currentUser?.uid !== uid
    ) {

      await stop("SESSION_CHANGED");
      return;

    }

    ui.unlock();

    timer = setInterval(async()=>{

      if(stopped || checking) return;

      checking = true;

      try {

        const result =
          await verifyPageAccess(page);

        if(
          !result.allowed ||
          result.uid !== uid
        ) {

          await stop(
            result.reason || "ACCESS_DENIED"
          );

        }

      } catch {

        await stop("ACCESS_DENIED");

      } finally {

        checking = false;

      }

    },60000);

  } catch {

    await stop("INITIALIZATION_FAILED");

  }

}
