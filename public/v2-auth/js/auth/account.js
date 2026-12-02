import { auth, authReady } from "./firebase.js";
import { AUTH_CONFIG } from "./config.js";

import {
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  validateEmail,
  validatePassword
} from "./validation.mjs";

export async function createPendingAccount(
  rawEmail, password
) {
  if (
    !AUTH_CONFIG.registrationEnabled ||
    !AUTH_CONFIG.apiBase
  ) {
    throw new Error("Registration is under testing.");
  }

  const email = validateEmail(rawEmail);
  validatePassword(password);

  await authReady;

  if (auth.currentUser) {
    throw new Error(
      "An account is already signed in."
    );
  }

  const result =
    await createUserWithEmailAndPassword(
      auth, email, password
    );

  return result.user;
}
