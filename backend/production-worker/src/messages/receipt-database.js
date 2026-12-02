import {
  MESSAGE_RECEIPTS
} from "./receipt-config.js";

import {
  createMigrationDatabase
} from "../migration/firestore.js";

import {
  createChatReader
} from "./chat-reader.js";

import {
  createSafetyReader
} from "./safety-reader.js";

import {
  createRelationshipReader
} from "./relationship-reader.js";

import {
  createReceiptReader
} from "./receipt-reader.js";

import {
  buildReceiptWrite
} from "./receipt-writes.js";

export function createReceiptDatabase(env) {

  if(
    !MESSAGE_RECEIPTS.enabled ||
    !MESSAGE_RECEIPTS.allowProductionWrites ||
    env.MESSAGING_ENABLED !== "true"
  ) {
    throw new Error("MESSAGING_DISABLED");
  }

  const database = createMigrationDatabase(env);

  return {

    async runTransaction(operation) {

      const transaction = await database.begin();

      const writes = [];

      try {

        const result = await operation({

          ...createChatReader(env,transaction),

          ...createSafetyReader(env,transaction),

          ...createRelationshipReader(env,transaction),

          ...createReceiptReader(env,transaction),

          writeReceipt(receipt) {

            if(
              writes.length >=
              MESSAGE_RECEIPTS.maxBatchSize
            ) {
              throw new Error("RECEIPT_LIMIT");
            }

            writes.push(

              buildReceiptWrite({

                ...receipt,

                projectId:env.FIREBASE_PROJECT_ID

              })

            );

          }

        });

        if(writes.length === 0) {

          await database.rollback(transaction);

          return result;

        }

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
