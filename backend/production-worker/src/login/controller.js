import {
  validateLoginRequest
} from "./validation.js";

import {
  verifyFirebasePassword
} from "./password.js";

export async function authenticateUsername({
  body,
  repository,
  rateLimiter,
  clientKey,
  tokenIssuer,
  verifyIdentity,
  authorizeSession,
  env
}) {
  if (env.USERNAME_LOGIN_ENABLED !== "true") {
    throw new Error("LOGIN_DISABLED");
  }

  const { username, password } =
    validateLoginRequest(body);

  await rateLimiter.consume({
    clientKey,
    username
  });

  const account =
    await repository.resolveUsername(username);

  if (!account?.uid || !account?.email) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const verified =
    await verifyFirebasePassword({
      email: account.email,
      password,
      expectedUid: account.uid,
      apiKey: env.FIREBASE_API_KEY
    });

  const identity =
    await verifyIdentity(verified.idToken);

  if (identity.uid !== account.uid ||
      identity.email_verified !== true) {
    throw new Error("LOGIN_NOT_ALLOWED");
  }

  const allowed = await authorizeSession({
    uid: account.uid,
    identity
  });

  if (allowed !== true) {
    throw new Error("LOGIN_NOT_ALLOWED");
  }

  const customToken =
    await tokenIssuer.issue(account.uid);

  return { customToken };
}
