import {
  acceptedRecoveryRequest
} from "./accepted.js";

import {
  RECOVERY_POLICY
} from "./policy.js";

import {
  RECOVERY_DELIVERY
} from "./delivery-config.js";

import {
  authorizeRecoveryClient
} from "./client-guard.js";

import {
  readRecoveryRequest
} from "./request-body.js";

import {
  createRecoveryServices
} from "./services.js";

import {
  deliverRecoveryChallenge
} from "./email-controller.js";

export async function requestPasswordRecovery(
  request,env
) {

  if (
    !RECOVERY_POLICY.enabled ||
    !RECOVERY_DELIVERY.emailEnabled ||
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    env.RECOVERY_EMAIL_ENABLED !== "true"
  ) {

    return new Response(
      JSON.stringify({
        error:"RECOVERY_UNAVAILABLE"
      }),
      {
        status:503,
        headers:{
          "Content-Type":"application/json",
          "Cache-Control":"no-store"
        }
      }
    );

  }

  // Activation remains blocked until the complete
  // recovery authorization flow is reviewed.

  return acceptedRecoveryRequest();

}
