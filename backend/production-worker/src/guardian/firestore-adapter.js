import {
  createMigrationDatabase
} from "../migration/firestore.js";

import {
  readConsentDocument
} from "./firestore-reader.js";

import {
  buildConsentCreate,
  buildConsentRevocation
} from "./firestore-writes.js";

import {
  GUARDIAN_FIRESTORE
} from "./firestore-config.js";

export function createGuardianFirestoreAdapter(env) {

  if(
    !GUARDIAN_FIRESTORE.enabled ||
    !GUARDIAN_FIRESTORE.allowProductionWrites ||
    env.GUARDIAN_CONSENT_ENABLED !== "true"
  ) {
    throw new Error("SERVICE_DISABLED");
  }

  const database = createMigrationDatabase(env);

  return {

    async runTransaction(operation) {

      const transaction = await database.begin();

      const writes = [];

      let snapshot = null;
      let accountUid = null;

      try {

        const result = await operation({

          async read(path) {

            if(snapshot || writes.length) {
              throw new Error("INVALID_READ_ORDER");
            }

            const match =
              /^guardianConsents\/([^/]+)$/.exec(path);

            if(!match) {
              throw new Error("INVALID_PATH");
            }

            accountUid = match[1];

            snapshot = await readConsentDocument(
              env,
              accountUid,
              transaction
            );

            return snapshot.record;

          },

          async create(path,record) {

            if(
              !snapshot ||
              snapshot.record !== null ||
              writes.length ||
              path !== `guardianConsents/${accountUid}`
            ) {
              throw new Error("CREATE_DENIED");
            }

            writes.push(
              buildConsentCreate(
                env.FIREBASE_PROJECT_ID,
                accountUid,
                record
              )
            );

          },

          async update(path,record) {

            if(
              !snapshot?.record ||
              !snapshot.updateTime ||
              writes.length ||
              path !== `guardianConsents/${accountUid}` ||
              record.accountUid !== accountUid ||
              record.status !== "REVOKED" ||
              record.revoked !== true ||
              record.consentGranted !== false ||
              !["APPROVED","REVOKED"].includes(
                snapshot.record.status
              )
            ) {
              throw new Error("UPDATE_DENIED");
            }

            writes.push(
              buildConsentRevocation(
                env.FIREBASE_PROJECT_ID,
                accountUid,
                snapshot.updateTime,
                record.revokedAt
              )
            );

          }

        });

        await database.commit(
          transaction,
          writes
        );

        return result;

      } catch(error) {

        try {

          await database.rollback(transaction);

        } catch {}

        throw error;

      }

    }

  };

}
