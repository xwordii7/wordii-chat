import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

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
  buildMessageDeleteWrite,
  buildReactionWrite
} from "./message-action-writes.js";

export function createMessageActionDatabase(env) {

  if(
    !MESSAGE_ACTIONS.enabled ||
    !MESSAGE_ACTIONS.allowProductionWrites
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

          deleteMessage(data) {

            writes.push(buildMessageDeleteWrite({

              projectId:env.FIREBASE_PROJECT_ID,

              ...data

            }));

          },

          writeReaction(state) {

            writes.push(buildReactionWrite({

              projectId:env.FIREBASE_PROJECT_ID,

              state

            }));

          }

        });

        if(writes.length > 1) {

          throw new Error("INVALID_WRITE_COUNT");

        }

        if(writes.length === 0) {

          await database.rollback(transaction);

          return result;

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
