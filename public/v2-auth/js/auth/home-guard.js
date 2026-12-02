import {
  auth,authReady
} from "./firebase.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  checkAccountAccess
} from "./account-access.js";

import {
  PROTECTED_CONFIG as CONFIG
} from "./protected-config.js";

export async function protectHome({
  onAllowed,
  onBlocked
}) {

  let sequence = 0;
  let timer = null;
  let stopped = false;

  function block(reason) {

    clearTimeout(timer);

    onBlocked?.(reason);

  }

  async function verify(user) {

    if(stopped) return;

    const current = ++sequence;

    clearTimeout(timer);

    block("CHECKING_SESSION");

    if(!user) {

      location.replace(CONFIG.loginPage);
      return;

    }

    try {

      const result = await checkAccountAccess(user);

      if(
        stopped ||
        current !== sequence ||
        auth.currentUser?.uid !== user.uid
      ) return;

      if(
        result.allowed === true &&
        result.reason === "ACTIVE"
      ) {

        onAllowed?.(user);

        timer = setTimeout(()=>{
          verify(auth.currentUser);
        },CONFIG.recheckInterval);

        return;

      }

      if(result.reason === "LEGACY_ACCOUNT") {

        location.replace(CONFIG.profilePage);
        return;

      }

      block(result.reason || "ACCESS_DENIED");

    } catch {

      if(current === sequence && !stopped) {

        block("SERVER_ELIGIBILITY_PENDING");

      }

    }

  }

  await authReady;

  const unsubscribe = onAuthStateChanged(
    auth,
    user=>verify(user)
  );

  return function stop() {

    stopped = true;
    sequence++;

    clearTimeout(timer);
    unsubscribe();

  };

}
