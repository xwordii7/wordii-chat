import {
  createLoginRepository
} from "./repository.js";

import {
  createLoginRateLimiter
} from "./rate-limit.js";

import {
  createTokenIssuer
} from "./token.js";

import {
  createSessionAuthorizer
} from "./session.js";

import {
  usernameLoginEndpoint
} from "./endpoint.js";

export function createUsernameLoginHandler({
  env,
  database,
  identityService,
  attemptStore,
  serviceAccount,
  verifyIdentity,
  checkAccountEligibility,
  getTrustedClientKey
}) {

  const repository = createLoginRepository({
    database,
    identityService,
    attemptStore
  });

  const rateLimiter = createLoginRateLimiter({
    repository,
    secret:env.LOGIN_RATE_LIMIT_SECRET
  });

  const tokenIssuer =
    createTokenIssuer(serviceAccount);

  const authorizeSession =
    createSessionAuthorizer({
      readUser:repository.readUser,
      readAuthAccount:repository.readAuthAccount,
      checkAccountEligibility
    });

  return async function handleLogin(request) {

    const clientKey =
      await getTrustedClientKey(request);

    return usernameLoginEndpoint(request,{
      env,
      repository,
      rateLimiter,
      tokenIssuer,
      verifyIdentity,
      authorizeSession,
      clientKey
    });
  };
}
