import {
  createRemoteJWKSet,
  jwtVerify
} from "jose";

const JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

export async function verifyMobileToken(request,env) {

  if (
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    env.RECOVERY_SMS_ENABLED !== "true"
  ) {
    throw new Error("RECOVERY_DISABLED");
  }

  const header =
    request.headers.get("Authorization") || "";

  if(!header.startsWith("Bearer ")) {
    throw new Error("UNAUTHORIZED");
  }

  const project = env.FIREBASE_PROJECT_ID;

  if(!project) {
    throw new Error("PROJECT_UNAVAILABLE");
  }

  const {payload} = await jwtVerify(
    header.slice(7).trim(),
    JWKS,
    {
      issuer:`https://securetoken.google.com/${project}`,
      audience:project,
      algorithms:["RS256"],
      requiredClaims:["exp","iat","sub","auth_time"]
    }
  );

  if (
    typeof payload.sub !== "string" ||
    !payload.sub ||
    payload.sub.length > 128 ||
    payload.firebase?.sign_in_provider !== "phone" ||
    typeof payload.phone_number !== "string"
  ) {
    throw new Error("INVALID_IDENTITY");
  }

  return {

    uid:payload.sub,

    authTime:payload.auth_time,

    phoneNumber:payload.phone_number,

    signInProvider:
      payload.firebase.sign_in_provider

  };

}
