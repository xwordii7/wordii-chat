import {
  validateRequestIntegrity
} from "./request-integrity.js";

import {
  isActivePending
} from "./pending-policy.js";

import { CONTACT_CONFIG } from "./config.js";
import { getAccessToken } from "../firebase.js";
import { createMigrationDatabase } from "../migration/firestore.js";
import { createSafetyReader } from "../messages/safety-reader.js";
import { createRelationshipReader } from "../messages/relationship-reader.js";
import { buildContactRequestQuery } from "./request-query.js";

function decodeRequest(doc) {

  const root =
    "projects/wordii-chat-v2/databases/(default)/documents/v2ContactRequests/";

  if(
    typeof doc?.name !== "string" ||
    !doc.name.startsWith(root)
  ) {
    throw new Error("INVALID_DOCUMENT");
  }

  const id = doc.name.slice(root.length);
  const f = doc.fields || {};

  if(
    !/^[a-f0-9]{64}$/.test(id) ||
    f.id?.stringValue !== id
  ) {
    throw new Error("INVALID_DOCUMENT");
  }

  const sender = f.senderUid?.stringValue;
  const recipient = f.recipientUid?.stringValue;
  const generation = f.generation?.stringValue;

  const validUid = uid =>
    typeof uid === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&
    !/^__.*__$/.test(uid);

  const createdAt = Number(f.createdAt?.integerValue);
  const expiresAt = Number(f.expiresAt?.integerValue);

  if(
    !validUid(sender) ||
    !validUid(recipient) ||
    sender === recipient ||
    typeof generation !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(generation) ||
    f.status?.stringValue !== "PENDING" ||
    !Number.isSafeInteger(createdAt) ||
    !Number.isSafeInteger(expiresAt) ||
    createdAt <= 0 ||
    createdAt > Date.now() ||
    expiresAt <= createdAt
  ) {
    throw new Error("INVALID_CONTACT_RECORD");
  }

  return {
    id,
    senderUid:f.senderUid?.stringValue,
    recipientUid:f.recipientUid?.stringValue,
    generation:f.generation?.stringValue,
    status:f.status?.stringValue,
    createdAt:Number(f.createdAt?.integerValue),
    expiresAt:Number(f.expiresAt?.integerValue)
  };
}

export function createInboxDatabase(env) {

  if(
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.CONTACTS_ENABLED !== "true" ||
    !CONTACT_CONFIG.enabled
  ) {
    throw new Error("CONTACTS_DISABLED");
  }

  const database = createMigrationDatabase(env);

  return {

    async runReadTransaction(operation) {

      const transaction = await database.begin();

      try {

        const token = await getAccessToken(
          env,
          "https://www.googleapis.com/auth/datastore"
        );

        return await operation({

          ...createSafetyReader(env,transaction),

          ...createRelationshipReader(env,transaction),

          async readContactRequests(uid,direction,limit) {

            const query = buildContactRequestQuery({
              authenticatedUid:uid,
              direction,
              limit
            });

            const response = await fetch(
              "https://firestore.googleapis.com/v1/projects/wordii-chat-v2/databases/(default)/documents:runQuery",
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
              throw new Error("INBOX_QUERY_FAILED");
            }

            const rows = await response.json();

            if(!Array.isArray(rows)) {
              throw new Error("INVALID_QUERY_RESPONSE");
            }

            const records = [];

            for(const row of rows) {

              if(!row.document) continue;

              const record = decodeRequest(
                row.document
              );

              await validateRequestIntegrity(record);

              const belongsToUser =
                direction === "incoming"
                  ? record.recipientUid === uid
                  : record.senderUid === uid;

              if(!belongsToUser) {
                throw new Error("INBOX_OWNER_MISMATCH");
              }

              if(!isActivePending(record)) continue;

              records.push(record);
            }

            return records;
          }
        });

      } finally {
        await database.rollback(transaction);
      }
    }
  };
}
