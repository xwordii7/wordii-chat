import {
  DIRECT_CHAT
} from "./direct-chat-config.js";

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
  buildDirectChatWrite
} from "./direct-chat-writes.js";

export function createDirectChatDatabase(env) {

  if(
    !DIRECT_CHAT.enabled ||
    !DIRECT_CHAT.allowProductionWrites ||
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

          createChat(chat) {

            if(writes.length >= 1) {
              throw new Error("CHAT_WRITE_LIMIT");
            }

            writes.push(buildDirectChatWrite({

              projectId:env.FIREBASE_PROJECT_ID,

              chat

            }));

          }

        });

        if(writes.length) {

          await database.commit(
            transaction,writes
          );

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
