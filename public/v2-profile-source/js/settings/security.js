import { auth } from "../auth/firebase.js";

import {
  sendPasswordResetEmail,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export async function requestPasswordReset() {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user || !user.email) {
    throw new Error(
      "Sign in with your email account first."
    );
  }

  if (!user.providerData.some(
    p=>p.providerId==="password"
  )) {
    throw new Error(
      "Use your account provider to manage your password."
    );
  }

  await sendPasswordResetEmail(
    auth,user.email
  );

  return {
    requested:true
  };
}

export async function logoutAccount() {
  await signOut(auth);

  location.replace("../../index.html");
}
