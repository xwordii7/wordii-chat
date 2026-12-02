import {
  auth
} from "../auth/firebase.js";

export async function getStoryAccountScope() {
  if (typeof auth.authStateReady !== "function") {
    throw new Error("Authentication state unavailable");
  }

  await auth.authStateReady();

  const user = auth.currentUser;

  if(!user || user.emailVerified !== true) {
    throw new Error("Verified account required");
  }

  return "account:"+user.uid;
}

export async function assertStoryScope(expected) {
  const current = await getStoryAccountScope();

  if (current !== expected) {
    throw new Error("Account changed. Reopen stories.");
  }
}
