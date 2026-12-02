import { auth, authReady } from "./firebase.js";

import {
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  LOGIN_CONFIG
} from "./login-config.js";

import {
  parseLoginIdentity
} from "./login-identity.js";

import {
  loginWithUsername
} from "./username-login.js";

export async function loginAccount(
  identifier,
  password
) {

  if(typeof identifier !== "string" ||
     !identifier.trim()) {

    throw new Error("Enter your email or username.");

  }

  if(typeof password !== "string" || !password) {

    throw new Error("Enter your password.");

  }

  await authReady;
  await auth.authStateReady();

  const identity = parseLoginIdentity(
    identifier.trim()
  );

  if(identity.type === "email") {

    if(!LOGIN_CONFIG.emailLoginEnabled) {

      throw new Error("Email login is unavailable.");

    }

    return await signInWithEmailAndPassword(
      auth,
      identity.value,
      password
    );

  }

  if(identity.type === "phone") {

    throw new Error(
      "Phone login is not available yet."
    );

  }

  if(!LOGIN_CONFIG.usernameLoginEnabled ||
     !LOGIN_CONFIG.apiBase) {

    throw new Error(
      "Username login is unavailable. Please use your registered email."
    );

  }

  return await loginWithUsername(
    identity.value,
    password
  );

}
