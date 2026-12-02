import {
  verifyFirebaseToken
} from "../auth.js";

import {
  getFirebaseUser
} from "../firebase.js";

export async function authenticateMessaging(
  request,
  env
) {

  try {

    if(env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
      throw new Error("UNAUTHORIZED");
    }

    const identity =
      await verifyFirebaseToken(request,env);

    if(
      !identity?.uid ||
      identity.emailVerified !== true ||
      !env.OTP_TEST_UID ||
      identity.uid !== env.OTP_TEST_UID
    ) {
      throw new Error("UNAUTHORIZED");
    }

    const account = await getFirebaseUser(
      env,
      identity.uid
    );

    const validSince = Number(
      account.validSince
    );

    if(
      account.localId !== identity.uid ||
      account.disabled === true ||
      account.deleted === true ||
      account.emailVerified !== true ||
      account.email !== identity.email ||
      account.validSince == null ||
      String(account.validSince).trim() === "" ||
      !Number.isSafeInteger(validSince) ||
      validSince <= 0 ||
      !Number.isSafeInteger(identity.authTime) ||
      identity.authTime < validSince ||
      identity.authTime > Math.floor(Date.now()/1000) ||
      !identity.email
    ) {
      throw new Error("UNAUTHORIZED");
    }

    return {

      uid:identity.uid,

      verified:true

    };

  } catch {

    throw new Error("UNAUTHORIZED");

  }

}
