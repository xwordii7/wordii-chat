import {
  createConsentDatabase
} from "./database.js";

import {
  createGuardianFirestoreAdapter
} from "./firestore-adapter.js";

import {
  GUARDIAN_POLICY
} from "./policy.js";

export function createGuardianService(env) {

  if(
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    !GUARDIAN_POLICY.enabled ||
    env.GUARDIAN_CONSENT_ENABLED !== "true"
  ) {
    throw new Error("SERVICE_DISABLED");
  }

  const adapter =
    createGuardianFirestoreAdapter(env);

  const database =
    createConsentDatabase(adapter);

  return {
    database
  };

}
