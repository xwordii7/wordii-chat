import { getAccessToken } from "../firebase.js";
import { buildContactRequestQuery } from "./request-query.js";

import { CONTACT_CONFIG } from "./config.js";
import { createMigrationDatabase } from "../migration/firestore.js";
import { readTransactionDocument } from "../messages/reader.js";
import { createSafetyReader } from "../messages/safety-reader.js";
import { createRelationshipReader } from "../messages/relationship-reader.js";

function validId(value) {
  return typeof value === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(value) &&
    !/^__.*__$/.test(value);
}

function encode(value) {
  if (typeof value === "string") {
    return {stringValue:value};
  }

  if (typeof value === "boolean") {
    return {booleanValue:value};
  }

  if (Number.isSafeInteger(value)) {
    return {integerValue:String(value)};
  }

  if (value === null) {
    return {nullValue:null};
  }

  if (Array.isArray(value)) {
    return {
      arrayValue:{values:value.map(encode)}
    };
  }

  if (value && typeof value === "object") {
    return {
      mapValue:{fields:encodeFields(value)}
    };
  }

  throw new Error("INVALID_FIELD");
}

function encodeFields(record) {
  return Object.fromEntries(
    Object.entries(record).map(
      ([key,value])=>[key,encode(value)]
    )
  );
}

export function createContactRequestDatabase(env) {

  if (
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.CONTACTS_ENABLED !== "true" ||
    !CONTACT_CONFIG.enabled ||
    !CONTACT_CONFIG.allowProductionWrites
  ) {
    throw new Error("CONTACTS_DISABLED");
  }

  const database = createMigrationDatabase(env);

  const root =
    "projects/wordii-chat-v2/databases/(default)/documents";

  return {

    async runTransaction(operation) {

      const transaction = await database.begin();
      const writes = [];
      const readPaths = new Map();

      function path(collection,id) {
        if (!validId(id)) {
          throw new Error("INVALID_DOCUMENT_ID");
        }

        return `${collection}/${id}`;
      }

      async function read(collection,id) {
        const key = path(collection,id);

        const record = await readTransactionDocument(
          env,key,transaction
        );

        readPaths.set(key,record !== null);

        return record;
      }

      function write(collection,id,record,create) {

        const key = path(collection,id);

        if (
          !readPaths.has(key) ||
          readPaths.get(key) === create ||
          writes.length >= 4 ||
          writes.some(w=>w.update.name === `${root}/${key}`)
        ) {
          throw new Error("INVALID_CONTACT_WRITE");
        }

        writes.push({
          update:{
            name:`${root}/${key}`,
            fields:encodeFields(record)
          },
          currentDocument:{
            exists:!create
          }
        });
      }

      try {

        const result = await operation({

          ...createSafetyReader(env,transaction),

          ...createRelationshipReader(env,transaction),

          async countPending(uid,direction) {

            if(!validId(uid)) {
              throw new Error("INVALID_UID");
            }

            if(!["incoming","outgoing"].includes(direction)) {
              throw new Error("INVALID_DIRECTION");
            }

            const token = await getAccessToken(
              env,
              "https://www.googleapis.com/auth/datastore"
            );

            const query = buildContactRequestQuery({
              authenticatedUid:uid,
              direction,
              limit:20
            });

            const response = await fetch(
              "https://firestore.googleapis.com/v1/"
              + root + ":runQuery",
              {
                method:"POST",
                headers:{
                  Authorization:`Bearer ${token}`,
                  "Content-Type":"application/json"
                },
                body:JSON.stringify({
                  ...query,
                  transaction
                }),
                redirect:"error",
                signal:AbortSignal.timeout(15000)
              }
            );

            if(!response.ok) {
              throw new Error("PENDING_QUERY_FAILED");
            }

            const rows = await response.json();

            if(!Array.isArray(rows)) {
              throw new Error("INVALID_PENDING_RESPONSE");
            }

            return rows.filter(row=>row.document).length;
          },

          readCapacityLock(uid) {
            return read("v2ContactCapacityLocks",uid);
          },

          saveCapacityLock(uid,record,create) {
            write("v2ContactCapacityLocks",uid,record,create);
          },

          readQuota(uid) {
            return read("v2ContactRateLimits",uid);
          },

          saveQuota(uid,record,create) {
            write("v2ContactRateLimits",uid,record,create);
          },

          readRequest(id) {
            return read("v2ContactRequests",id);
          },

          readRelationshipRecord(id) {
            return read("trustedRelationships",id);
          },

          createRequest(record) {
            write(
              "v2ContactRequests",
              record.id,
              record,
              true
            );
          },

          updateRequest(record) {
            write(
              "v2ContactRequests",
              record.id,
              record,
              false
            );
          },

          saveRelationship(id,record,create) {
            write(
              "trustedRelationships",
              id,
              record,
              create
            );
          }

        });

        if (writes.length) {
          await database.commit(transaction,writes);
        } else {
          await database.rollback(transaction);
        }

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
