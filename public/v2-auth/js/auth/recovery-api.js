import {
  RECOVERY_API
} from "./recovery-api-config.js";

async function recoveryRequest(path,body) {

  if(
    !RECOVERY_API.enabled ||
    !RECOVERY_API.baseURL
  ) {
    throw new Error("RECOVERY_DISABLED");
  }

  const base = new URL(RECOVERY_API.baseURL);

  if(base.protocol !== "https:") {
    throw new Error("INSECURE_RECOVERY_API");
  }

  const response = await fetch(
    new URL(path,base),
    {
      method:"POST",

      headers:{
        "Content-Type":"application/json"
      },

      body:JSON.stringify(body),

      cache:"no-store",

      credentials:"omit",

      redirect:"error",

      signal:AbortSignal.timeout(15000)
    }
  );

  if(!response.ok) {
    throw new Error("RECOVERY_REQUEST_FAILED");
  }

  return response.json();

}

export function requestRecoveryOTP(method,identifier) {

  return recoveryRequest(
    "/auth/recovery/request",
    {method,identifier}
  );

}

export function verifyRecoveryOTP(challengeId,otp) {

  return recoveryRequest(
    "/auth/recovery/verify",
    {challengeId,otp}
  );

}

export function resendRecoveryOTP(challengeId) {

  return recoveryRequest(
    "/auth/recovery/resend",
    {challengeId}
  );

}
