import {
  MIGRATION_POLICY
} from "./policy.js";

export async function checkMigrationEligibility(
  env,identity,account,database
) {

  if(
    !MIGRATION_POLICY.enabled ||
    env.PROFILE_MIGRATION_ENABLED !== "true" ||
    !identity?.uid ||
    !env.OTP_TEST_UID ||
    identity.uid !== env.OTP_TEST_UID ||
    identity.verified !== true
  ) {
    return false;
  }

  if(
    !account ||
    account.localId !== identity.uid ||
    account.disabled ||
    account.deleted ||
    account.emailVerified !== true ||
    account.email !== identity.email ||
    !Number.isFinite(identity.authTime) ||
    identity.authTime < Number(account.validSince || 0)
  ) {
    return false;
  }

  const profile = await database.readDocument(
    "users",identity.uid
  );

  const privateProfile = await database.readDocument(
    "privateProfiles",identity.uid
  );

  if(
    !profile ||
    privateProfile ||
    profile.suspended === true ||
    profile.disabled === true ||
    profile.deleted === true
  ) {
    return false;
  }

  return true;

}
