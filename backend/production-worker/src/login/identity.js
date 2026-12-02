import { jwtVerify, createRemoteJWKSet } from "jose";
import { getFirebaseUser } from "../firebase.js";

const JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

export function createIdentityVerifier(env) {

  return async function verifyIdentity(token) {

    const project = env.FIREBASE_PROJECT_ID;

    const { payload } = await jwtVerify(
      token,
      JWKS,
      {
        issuer:
          `https://securetoken.google.com/${project}`,
        audience:project,
        algorithms:["RS256"],
        requiredClaims:[
          "exp","iat","sub","auth_time"
        ]
      }
    );

    const uid = payload.sub;

    if (
      typeof uid !== "string" ||
      !uid ||
      uid.length > 128 ||
      payload.email_verified !== true ||
      payload.firebase?.sign_in_provider !== "password"
    ) {
      throw new Error("INVALID_SESSION");
    }

    const user = await getFirebaseUser(env,uid);

    if (
      user.localId !== uid ||
      user.email !== payload.email ||
      user.emailVerified !== true ||
      user.disabled === true ||
      user.deleted === true ||
      user.mfaInfo?.length ||
      !Number.isFinite(payload.auth_time) ||
      payload.auth_time > Date.now()/1000 ||
      user.validSince == null ||
      String(user.validSince).trim() === "" ||
      !Number.isFinite(Number(user.validSince)) ||
      Number(user.validSince) <= 0 ||
      payload.auth_time < Number(user.validSince)
    ) {
      throw new Error("INVALID_SESSION");
    }

    return {
      ...payload,
      uid
    };

  };

}
