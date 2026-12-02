import { auth, authReady } from "./firebase.js";

import {
  sendEmailVerification,
  reload,
  getIdToken
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

let busy = false;
let lastSent = 0;

export async function requestEmailVerification() {
  await authReady;

  const user = auth.currentUser;

  if (!user || !user.email) {
    throw new Error("Please log in first.");
  }

  if (busy) {
    throw new Error("Please wait.");
  }

  busy = true;

  try {
    await reload(user);

    if (auth.currentUser?.uid !== user.uid) {
      throw new Error("Session changed.");
    }

    if (user.emailVerified) {
      return { verified: true };
    }

    if (Date.now() - lastSent < 60000) {
      throw new Error("Please wait before resending.");
    }

    await sendEmailVerification(user);

    lastSent = Date.now();

    return {
      verified: false,
      sent: true,
      resendAfter: 60
    };
  } finally {
    busy = false;
  }
}

export async function refreshEmailVerification() {
  await authReady;

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in first.");
  }

  await reload(user);

  if (auth.currentUser?.uid !== user.uid) {
    throw new Error("Session changed.");
  }

  if (user.emailVerified) {
    await getIdToken(user, true);
  }

  return {
    verified: user.emailVerified === true
  };
}
