import {
  createReactionReader
} from "./reaction-reader.js";

import {
  MESSAGE_HISTORY
} from "./history-config.js";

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
  readMessageHistory
} from "./history-reader.js";

export function createHistoryDatabase(env) {

  if(
    !MESSAGE_HISTORY.enabled ||
    !MESSAGE_HISTORY.allowProductionAccess ||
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

          ...createReactionReader(env,transaction),

          ...createSafetyReader(env,transaction),

          ...createRelationshipReader(env,transaction),

          readMessageHistory(body) {

            return readMessageHistory(

              env,

              transaction,

              body

            );

          }

        });

      } finally {

        await database.rollback(transaction);

      }

    }

  };

}
