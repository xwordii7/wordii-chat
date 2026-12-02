import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

export async function verifyFirebaseToken(request, env) {
  const header = request.headers.get("Authorization") || "";

  if (!header.startsWith("Bearer ")) {
    throw new Error("Unauthorized");
  }

  const token = header.slice(7).trim();
  const project = env.FIREBASE_PROJECT_ID;

  if (project !== "wordii-chat") {
    throw new Error("Invalid project");
  }

  if (!token || token.length > 16384) {
    throw new Error("Invalid token");
  }

  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${project}`,
    audience: project,
    algorithms: ["RS256"],
    requiredClaims: ["exp", "iat", "sub", "auth_time"]
  });

  if (
    typeof payload.sub !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(payload.sub) ||
    !Number.isSafeInteger(payload.auth_time) ||
    payload.auth_time <= 0 ||
    payload.auth_time > Math.floor(Date.now()/1000) ||
    payload.sub.length > 128 ||
    ["__proto__", "constructor", "prototype"]
      .includes(payload.sub) ||
    typeof payload.email !== "string" ||
    !payload.email.trim() ||
    payload.firebase?.sign_in_provider === "anonymous"
  ) {
    throw new Error("Invalid account");
  }

  return {
    uid: payload.sub,
    authTime: payload.auth_time,
    email: payload.email,
    verified: payload.email_verified === true,
    emailVerified: payload.email_verified === true,
    claims: {
      admin: payload.admin === true
    }
  };
}
