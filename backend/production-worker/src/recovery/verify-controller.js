import {
  RECOVERY_POLICY
} from "./policy.js";

import {
  RESET_POLICY
} from "./reset-policy.js";

import {
  authorizeRecoveryClient
} from "./client-guard.js";

import {
  readRecoveryRequest
} from "./request-body.js";

import {
  validateVerificationRequest
} from "./verify-request.js";

import {
  verificationUnavailable,
  verificationRejected
} from "./verify-response.js";

import {
  verifyRecoveryOTP
} from "./verify-service.js";

import {
  createVerificationResult
} from "./verification-result.js";

export async function verifyPasswordRecovery(
  request,env
) {

  if (
    !RECOVERY_POLICY.enabled ||
    !RESET_POLICY.enabled ||
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    env.RECOVERY_EMAIL_ENABLED !== "true"
  ) {
    return verificationUnavailable();
  }

  try {

    const allowed = await authorizeRecoveryClient(
      env,request,"verify"
    );

    if(!allowed) {
      return verificationRejected();
    }

    const body = await readRecoveryRequest(
      request
    );

    const {challengeId,otp} =
      validateVerificationRequest(body);

    const result = await verifyRecoveryOTP(
      env,challengeId,otp
    );

    return createVerificationResult(result);

  } catch {

    return verificationRejected();

  }

}
