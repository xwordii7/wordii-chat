import {
  getLegalPolicy
} from "../guardian/legal-policy.js";

import {
  createUsernameLoginHandler
} from "./integration.js";

import {
  createFirestoreLoginDatabase
} from "./firestore-adapter.js";

import {
  createFirebaseIdentityService
} from "./firebase-adapter.js";

import {
  createDurableAttemptStore
} from "./durable-adapter.js";

import {
  createIdentityVerifier
} from "./identity.js";

import {
  createEligibilityChecker
} from "./eligibility.js";

export async function handleUsernameLogin(
  request,env
) {

  if (env.USERNAME_LOGIN_ENABLED !== "true") {
    return Response.json(
      {error:"LOGIN_DISABLED"},
      {status:503}
    );
  }

  try {

    const database =
      createFirestoreLoginDatabase(env);

    const identityService =
      createFirebaseIdentityService(env);

    const attemptStore =
      createDurableAttemptStore(env);

    const serviceAccount = JSON.parse(
      env.FIREBASE_OTP_SERVICE_ACCOUNT
    );

    if (
      serviceAccount.project_id !==
      env.FIREBASE_PROJECT_ID
    ) {
      throw new Error("PROJECT_MISMATCH");
    }

    const eligibility =
      createEligibilityChecker(database,{
        ...getLegalPolicy(env),
        approved:
          env.LEGAL_DOCUMENTS_APPROVED === "true"
      });

    const handler = createUsernameLoginHandler({

      env,
      database,
      identityService,
      attemptStore,
      serviceAccount,

      verifyIdentity:
        createIdentityVerifier(env),

      checkAccountEligibility: async uid => {

        if (!env.OTP_TEST_UID ||
            uid !== env.OTP_TEST_UID) {
          return false;
        }

        return await eligibility(uid);

      },

      getTrustedClientKey: async request => {

        return request.headers.get(
          "CF-Connecting-IP"
        );

      }

    });

    return await handler(request);

  } catch {

    return Response.json(
      {error:"SERVICE_UNAVAILABLE"},
      {
        status:503,
        headers:{"Cache-Control":"no-store"}
      }
    );

  }

}
