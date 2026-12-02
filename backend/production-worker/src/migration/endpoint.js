import {
  verifyFirebaseToken
} from "../auth.js";

import {
  MIGRATION_POLICY
} from "./policy.js";

import {
  MIGRATION_TRANSACTION
} from "./transaction-config.js";

import {
  readMigrationBody
} from "./request-body.js";

import {
  migrateExistingProfile
} from "./engine.js";

function reply(data,status=200) {

  return Response.json(data,{

    status,

    headers:{
      "Cache-Control":"no-store",
      "X-Content-Type-Options":"nosniff",
      "Referrer-Policy":"no-referrer"
    }

  });

}

export async function handleProfileMigration(
  request,env
) {

  if(request.method !== "POST") {
    return reply({ok:false},405);
  }

  if(
    !MIGRATION_POLICY.enabled ||
    !MIGRATION_TRANSACTION.enabled ||
    env.PROFILE_MIGRATION_ENABLED !== "true"
  ) {
    return reply({
      ok:false,
      error:"MIGRATION_UNAVAILABLE"
    },503);
  }

  let identity;

  try {

    identity = await verifyFirebaseToken(
      request,env
    );

  } catch {

    return reply({
      ok:false,
      error:"AUTHENTICATION_REQUIRED"
    },401);

  }

  if(
    !identity.uid ||
    identity.verified !== true ||
    !env.OTP_TEST_UID ||
    identity.uid !== env.OTP_TEST_UID
  ) {
    return reply({ok:false},403);
  }

  const now = Math.floor(Date.now()/1000);

  if(
    !Number.isFinite(identity.authTime) ||
    identity.authTime > now ||
    now - identity.authTime > 300
  ) {
    return reply({
      ok:false,
      error:"RECENT_LOGIN_REQUIRED"
    },403);
  }

  let body;

  try {

    body = await readMigrationBody(request);

  } catch {

    return reply({
      ok:false,
      error:"INVALID_REQUEST"
    },400);

  }

  try {

    const result = await migrateExistingProfile(
      env,identity,body
    );

    return reply(result);

  } catch(error) {

    if(error.message === "CONSENT_REQUIRED") {

      return reply({
        ok:false,
        error:"CONSENT_REQUIRED"
      },403);

    }

    return reply({
      ok:false,
      error:"MIGRATION_FAILED"
    },400);

  }

}
