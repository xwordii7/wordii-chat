import { auth } from "./firebase.js";

import {
  signInWithCustomToken
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  LOGIN_CONFIG
} from "./login-config.js";

import {
  parseLoginIdentity
} from "./login-identity.js";

export async function loginWithUsername(
  username,
  password
) {
  if (!LOGIN_CONFIG.usernameLoginEnabled ||
      !LOGIN_CONFIG.apiBase) {
    throw new Error(
      "Username login is temporarily unavailable. Please use your registered email."
    );
  }

  const identity = parseLoginIdentity(username);

  if (identity.type !== "username") {
    throw new Error("Enter a valid username.");
  }

  if (!password) {
    throw new Error("Enter your password.");
  }

  const endpoint = new URL(
    LOGIN_CONFIG.apiBase + LOGIN_CONFIG.usernameEndpoint
  );

  if (
    endpoint.origin !==
      "https://wordii-chat-v2-api.xwordii7.workers.dev" ||
    endpoint.pathname !== "/auth/username-login" ||
    endpoint.username || endpoint.password ||
    endpoint.search || endpoint.hash
  ) {
    throw new Error("Invalid authentication endpoint.");
  }

  const controller = new AbortController();

  const timeout = setTimeout(
    ()=>controller.abort(),
    LOGIN_CONFIG.requestTimeout
  );

  try {
    const response = await fetch(
      LOGIN_CONFIG.apiBase +
      LOGIN_CONFIG.usernameEndpoint,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: identity.value,
          password
        }),
        signal: controller.signal,
        cache: "no-store",
        credentials: "omit",
        redirect: "error"
      }
    );

    if (response.status === 429) {
      throw new Error(
        "Too many attempts. Try again later."
      );
    }

    if (!response.ok) {
      throw new Error(
        "Unable to sign in. Check your credentials."
      );
    }

    const result = await response.json();

    if (typeof result.customToken !== "string" ||
        !result.customToken) {
      throw new Error("Invalid login response.");
    }

    return await signInWithCustomToken(
      auth,
      result.customToken
    );

  } finally {
    clearTimeout(timeout);
  }
}
