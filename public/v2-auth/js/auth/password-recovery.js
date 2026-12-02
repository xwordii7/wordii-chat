import { auth, authReady } from "./firebase.js";

import {
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export async function recoverByEmail(rawEmail) {

  await authReady;

  const email = String(rawEmail || "")
    .trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }

  try {

    await sendPasswordResetEmail(auth,email);

  } catch(error) {

    if (error.code !== "auth/user-not-found") {
      throw error;
    }

  }

  return {
    ok:true,
    message:
      "If an account exists, a password reset link will be sent to your registered email."
  };

}
