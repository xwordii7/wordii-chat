import {
  MESSAGE_TYPING
} from "./typing-config.js";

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
  createTypingReader
} from "./typing-reader.js";

import {
  buildTypingWrite
} from "./typing-writes.js";

export function createTypingDatabase(env) {

  if(
    !MESSAGE_TYPING.enabled ||
    !MESSAGE_TYPING.allowProductionWrites ||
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

          ...createTypingReader(env,transaction),

          writeTyping(record) {

            if(writes.length >= 1) {
              throw new Error("TYPING_WRITE_LIMIT");
            }

            writes.push(buildTypingWrite({

              projectId:env.FIREBASE_PROJECT_ID,

              record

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
