import {
  RECEIPT_READ
} from "./receipt-read-config.js";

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

export function createReceiptReadDatabase(env) {

  if(
    !RECEIPT_READ.enabled ||
    !RECEIPT_READ.allowProductionAccess ||
    env.MESSAGING_ENABLED !== "true"
  ) {
    throw new Error("MESSAGING_DISABLED");
  }

  const database = createMigrationDatabase(env);

  return {

    async runReadTransaction(operation) {

      const transaction = await database.begin();

      try {

        return await operation({

          ...createChatReader(env,transaction),

          ...createSafetyReader(env,transaction),

          ...createRelationshipReader(env,transaction),

          ...createReceiptReader(env,transaction)

        });

      } finally {

        await database.rollback(transaction);

      }

    }

  };

}
