import {
  verifyFirebaseToken
} from "../auth.js";

import {
  getFirebaseUser
} from "../firebase.js";

import {
  createFirestoreLoginDatabase
} from "./firestore-adapter.js";

import {
  readAccountStatus
} from "./account-status.js";

import { getLegalPolicy } from "../guardian/legal-policy.js";

function reply(data,status=200) {

  return Response.json(data,{
    status,
    headers:{
      "Cache-Control":"no-store",
      "X-Content-Type-Options":"nosniff"
    }
  });

}

export async function handleAccountAccess(
  request,env
) {

  if(env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    return reply({
      allowed:false,
      reason:"SERVER_ELIGIBILITY_PENDING"
    },503);
  }

  if(request.method !== "POST") {
    return reply({allowed:false},405);
  }

  if(
    env.ACCOUNT_ACCESS_ENABLED !== "true" &&
    !(
      env.FIREBASE_PROJECT_ID === "wordii-chat-v2" &&
      env.PROFILE_TEST_ENABLED === "true" &&
      Boolean(env.OTP_TEST_UID)
    )
  ) {
    return reply({
      allowed:false,
      reason:"SERVER_ELIGIBILITY_PENDING"
    },503);
  }

  try {

    const identity =
      await verifyFirebaseToken(request,env);

    if(
      !identity.uid ||
      identity.verified !== true ||
      (
        env.ACCOUNT_ACCESS_ENABLED !== "true" &&
        (
          !env.OTP_TEST_UID ||
          identity.uid !== env.OTP_TEST_UID
        )
      )
    ) {
      return reply({
      allowed:false,
      reason:"ACCESS_DENIED"
    },403);
    }

    const account = await getFirebaseUser(
      env,identity.uid
    );

    if(
      !account ||
      account.localId !== identity.uid ||
      account.disabled ||
      account.deleted ||
      account.emailVerified !== true ||
      account.email !== identity.email ||
      !Number.isSafeInteger(identity.authTime) ||
      identity.authTime <= 0 ||
      identity.authTime > Date.now() / 1000 ||
      account.validSince == null ||
      String(account.validSince).trim() === "" ||
      !Number.isFinite(Number(account.validSince)) ||
      Number(account.validSince) <= 0 ||
      identity.authTime < Number(account.validSince)
    ) {
      return reply({
      allowed:false,
      reason:"ACCESS_DENIED"
    },403);
    }

    if (
      !identity.email ||
      !account.email ||
      account.localId !== identity.uid
    ) {
      return reply({
      allowed:false,
      reason:"ACCESS_DENIED"
    },403);
    }

    const database =
      createFirestoreLoginDatabase(env);

    const result = await readAccountStatus(
      database,identity.uid,{
        ...getLegalPolicy(env),
        approved: env.LEGAL_DOCUMENTS_APPROVED === "true"
      }
    );

    return reply({
      allowed:result.allowed === true,
      reason:result.reason,
      uid:identity.uid
    });

  } catch {

    return reply({
      allowed:false,
      reason:"ACCESS_DENIED"
    },403);

  }

}
