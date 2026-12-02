import {
  MIGRATION_POLICY
} from "./policy.js";

import {
  MIGRATION_TRANSACTION
} from "./transaction-config.js";

import {
  createMigrationDatabase
} from "./firestore.js";

import {
  readMigrationProfiles
} from "./reader.js";

import {
  validateMigrationSnapshot
} from "./transaction-guard.js";

import {
  buildMigrationWrites
} from "./writes.js";

import {
  validateProfileCompletion
} from "./validation.js";

import {
  getFirebaseUser
} from "../firebase.js";

export async function migrateExistingProfile(
  env,identity,body
) {

  if(
    !MIGRATION_POLICY.enabled ||
    !MIGRATION_TRANSACTION.enabled ||
    env.PROFILE_MIGRATION_ENABLED !== "true"
  ) {
    throw new Error("MIGRATION_DISABLED");
  }

  const uid = identity?.uid;

  if(
    !uid ||
    !env.OTP_TEST_UID ||
    uid !== env.OTP_TEST_UID ||
    identity.verified !== true
  ) {
    throw new Error("ACCOUNT_NOT_ALLOWED");
  }

  const data = validateProfileCompletion(body);

  if(data.ageGroup !== "adult") {
    throw new Error("CONSENT_REQUIRED");
  }

  const account = await getFirebaseUser(env,uid);

  if(
    account.localId !== uid ||
    account.disabled ||
    account.deleted ||
    account.emailVerified !== true ||
    account.email !== identity.email ||
    !Number.isFinite(identity.authTime) ||
    identity.authTime < Number(account.validSince || 0)
  ) {
    throw new Error("ACCOUNT_UNAVAILABLE");
  }

  const database = createMigrationDatabase(env);

  const transaction = await database.begin();

  try {

    const snapshot = await readMigrationProfiles(
      env,uid,transaction
    );

    validateMigrationSnapshot(snapshot);

    const writes = buildMigrationWrites(
      env.FIREBASE_PROJECT_ID,
      uid,
      data
    );

    await database.commit(
      transaction,writes
    );

    return {
      ok:true,
      profileCompleted:true
    };

  } catch(error) {

    try {
      await database.rollback(transaction);
    } catch {
      // Transaction may already be closed.
    }

    throw error;

  }

}
