import {
  createMigrationDatabase
} from "../migration/firestore.js";

import {
  createRelationshipId
} from "../messages/relationship-id.js";

import {
  readTransactionDocument
} from "../messages/reader.js";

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

export function createBlockDatabase(env) {

  if (
    env.V2_BLOCK_ENABLED !== "true" ||
    env.V2_BLOCK_WRITES !== "true" ||
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    !env.V2_BLOCK_TEST_PROJECT ||
    env.FIREBASE_PROJECT_ID !== env.V2_BLOCK_TEST_PROJECT ||
    env.FIREBASE_PROJECT_ID === "wordii-chat"
  ) {
    throw new Error("BLOCK_DATABASE_DISABLED");
  }

  const database = createMigrationDatabase(env);

  const root =
    `projects/${env.FIREBASE_PROJECT_ID}` +
    `/databases/(default)/documents`;

  return {

    async runTransaction(operation) {

      const transaction = await database.begin();
      const writes = [];

      try {

        const result = await operation({

          async readRelationship(first,second) {

            const id = await createRelationshipId(
              first,second
            );

            return readTransactionDocument(
              env,
              `trustedRelationships/${id}`,
              transaction
            );
          },

          async readContactRequest(first,second) {
            const id = await createRelationshipId(first,second);

            return readTransactionDocument(
              env,
              `v2ContactRequests/${id}`,
              transaction
            );
          },

          async invalidateContactRequest(first,second) {

            const id = await createRelationshipId(first,second);

            writes.push({
              update:{
                name:`${root}/v2ContactRequests/${id}`,
                fields:encodeFields({
                  status:"CANCELLED",
                  resolvedAt:Date.now()
                })
              },
              updateMask:{
                fieldPaths:["status","resolvedAt"]
              },
              currentDocument:{exists:true}
            });
          },

          async writeRelationship(first,second,record) {

            const id = await createRelationshipId(
              first,second
            );

            writes.push({
              update:{
                name:`${root}/trustedRelationships/${id}`,
                fields:encodeFields(record)
              },
              updateMask:{
                fieldPaths:Object.keys(record)
              }
            });
          },

          async writeBlockedAccount(owner,target,blocked) {

            writes.push({
              update:{
                name:
                  `${root}/v2BlockedAccounts/${owner}` +
                  `/accounts/${target}`,
                fields:encodeFields({
                  ownerUid:owner,
                  targetUid:target,
                  blocked,
                  updatedAt:Date.now()
                })
              }
            });
          }

        });

        if(![2,3].includes(writes.length)) {
          throw new Error("INVALID_BLOCK_TRANSACTION");
        }

        await database.commit(transaction,writes);

        return result;

      } catch(error) {

        await database.rollback(transaction)
          .catch(()=>{});

        throw error;
      }
    }
  };
}
