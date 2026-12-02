import { CONTACT_CONFIG } from "./config.js";
import { createMigrationDatabase } from "../migration/firestore.js";
import { readTransactionDocument } from "../messages/reader.js";
import { createSafetyReader } from "../messages/safety-reader.js";

export function createSearchQuotaDatabase(env) {

  if(
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.CONTACTS_ENABLED !== "true" ||
    !CONTACT_CONFIG.enabled ||
    !CONTACT_CONFIG.allowProductionWrites
  ) {
    throw new Error("CONTACTS_DISABLED");
  }

  const database = createMigrationDatabase(env);

  return {

    async transaction(operation) {

      const transaction = await database.begin();
      const reads = new Map();
      const writes = [];

      function path(uid) {

        if(
          typeof uid !== "string" ||
          !/^[a-zA-Z0-9_-]{1,128}$/.test(uid) ||
          /^__.*__$/.test(uid)
        ) {
          throw new Error("INVALID_UID");
        }

        return `v2SearchRateLimits/${uid}`;
      }

      try {

        const result = await operation({

          ...createSafetyReader(env,transaction),

          async readSearchQuota(uid) {

            const key = path(uid);

            const record = await readTransactionDocument(
              env,key,transaction
            );

            if(record !== null && record.uid !== uid) {
              throw new Error("QUOTA_OWNER_MISMATCH");
            }

            reads.set(key,record !== null);

            return record;
          },

          saveSearchQuota(uid,record) {

            const key = path(uid);

            if(
              !reads.has(key) ||
              writes.length !== 0 ||
              record.uid !== uid ||
              !Array.isArray(record.history) ||
              record.history.length > 100 ||
              record.history.some(t=>
                !Number.isSafeInteger(t) ||
                t <= 0 ||
                t > Date.now()
              ) ||
              !Number.isSafeInteger(record.updatedAt)
            ) {
              throw new Error("INVALID_QUOTA_WRITE");
            }

            writes.push({

              update:{
                name:
                  "projects/wordii-chat-v2/databases/(default)/documents/"
                  + key,

                fields:{
                  uid:{stringValue:uid},

                  history:{
                    arrayValue:{
                      values:record.history.map(t=>({
                        integerValue:String(t)
                      }))
                    }
                  },

                  updatedAt:{
                    integerValue:String(record.updatedAt)
                  },

                  schemaVersion:{integerValue:"2"}
                }
              },

              currentDocument:{
                exists:reads.get(key)
              }
            });
          }
        });

        if(writes.length !== 1) {
          throw new Error("INVALID_QUOTA_TRANSACTION");
        }

        await database.commit(transaction,writes);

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
