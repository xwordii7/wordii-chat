import {
  verifyFirebaseToken
} from "../auth.js";

import {
  getFirebaseUser
} from "../firebase.js";

export async function authenticateGuardianRequest(
  request,env
) {

  if (env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    throw new Error("INVALID_PROJECT");
  }

  const identity = await verifyFirebaseToken(
    request,env
  );

  if(
    !identity?.uid ||
    identity.verified !== true
  ) {
    throw new Error("UNAUTHORIZED");
  }

  const account = await getFirebaseUser(
    env,identity.uid
  );

  if(
    !account ||
    account.deleted === true ||
    !identity.email ||
    account.localId !== identity.uid ||
    account.disabled === true ||
    account.emailVerified !== true ||
    account.email !== identity.email
  ) {
    throw new Error("UNAUTHORIZED");
  }

  const validSince = Number(
    account.validSince
  );

  if(
    account.validSince == null ||
    String(account.validSince).trim() === "" ||
    !Number.isFinite(validSince) ||
    validSince <= 0 ||
    !Number.isFinite(identity.authTime) ||
    identity.authTime > Date.now() / 1000 ||
    identity.authTime < validSince
  ) {
    throw new Error("SESSION_EXPIRED");
  }

  return {

    uid:identity.uid,

    email:account.email,

    emailVerified:true,

    authTime:identity.authTime

  };

}
