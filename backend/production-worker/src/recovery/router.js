import {
  RECOVERY_ROUTES
} from "./routes.js";

import {
  requestPasswordRecovery
} from "./request.js";

import {
  verifyPasswordRecovery
} from "./verify-controller.js";

import {
  recoverySecurityHeaders
} from "./headers.js";

export async function handleRecoveryRoute(
  request,env
) {

  const path = new URL(request.url).pathname;

  if(request.method !== "POST") {
    return new Response(
      JSON.stringify({
        error:"METHOD_NOT_ALLOWED"
      }),
      {
        status:405,
        headers:recoverySecurityHeaders()
      }
    );
  }

  if(
    !RECOVERY_ROUTES.enabled ||
    env.PASSWORD_RECOVERY_ENABLED !== "true"
  ) {
    return new Response(
      JSON.stringify({
        error:"RECOVERY_UNAVAILABLE"
      }),
      {
        status:503,
        headers:recoverySecurityHeaders()
      }
    );
  }

  switch(path) {

    case RECOVERY_ROUTES.request:
      return requestPasswordRecovery(request,env);

    case RECOVERY_ROUTES.verify:
      return verifyPasswordRecovery(request,env);

    default:
      return new Response(
        JSON.stringify({
          error:"RECOVERY_UNAVAILABLE"
        }),
        {
          status:503,
          headers:recoverySecurityHeaders()
        }
      );

  }

}
