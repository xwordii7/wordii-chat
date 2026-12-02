import {
  recoverySecurityHeaders
} from "./headers.js";

export function verificationUnavailable() {

  return new Response(
    JSON.stringify({
      verified:false,
      error:"RECOVERY_UNAVAILABLE"
    }),
    {
      status:503,
      headers:recoverySecurityHeaders()
    }
  );

}

export function verificationRejected() {

  return new Response(
    JSON.stringify({
      verified:false,
      message:"Invalid or expired verification code."
    }),
    {
      status:400,
      headers:recoverySecurityHeaders()
    }
  );

}
