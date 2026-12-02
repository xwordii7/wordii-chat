import {
  GUARDIAN_ROUTES
} from "./routes.js";

import {
  GUARDIAN_POLICY
} from "./policy.js";

import {
  authenticateGuardianRequest
} from "./auth.js";

import {
  requireRecentAuthentication
} from "./recent-auth.js";

import {
  guardianResponse,
  guardianUnavailable
} from "./response.js";

export async function handleGuardianRequest(
  request,env
) {

  if (env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    return guardianUnavailable();
  }

  const path = new URL(request.url).pathname;

  const allowedRoutes = [

    GUARDIAN_ROUTES.request,

    GUARDIAN_ROUTES.status,

    GUARDIAN_ROUTES.approve,

    GUARDIAN_ROUTES.revoke

  ];

  if(!allowedRoutes.includes(path)) {

    return guardianResponse({
      success:false,
      code:"NOT_FOUND"
    },404);

  }

  if(request.method !== "POST") {

    return guardianResponse({
      success:false,
      code:"METHOD_NOT_ALLOWED"
    },405);

  }

  if(
    !GUARDIAN_ROUTES.enabled ||
    !GUARDIAN_POLICY.enabled ||
    env.GUARDIAN_CONSENT_ENABLED !== "true"
  ) {

    return guardianUnavailable();

  }

  try {

    const identity =
      await authenticateGuardianRequest(
        request,env
      );

    if(
      path === GUARDIAN_ROUTES.approve ||
      path === GUARDIAN_ROUTES.revoke
    ) {

      requireRecentAuthentication(identity);

    }

    if(path === GUARDIAN_ROUTES.status) {

      return guardianResponse({
        success:true,
        status:"VERIFICATION_UNAVAILABLE",
        canRequest:false,
        activationAllowed:false
      },200);

    }

    return guardianUnavailable();

  } catch {

    return guardianResponse({

      success:false,

      code:"ACCESS_DENIED",

      activationAllowed:false

    },403);

  }

}
