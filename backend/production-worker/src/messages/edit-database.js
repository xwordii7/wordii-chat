import {
  MESSAGE_EDIT
} from "./edit-config.js";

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
  buildMessageEditWrite
} from "./edit-writes.js";

export function createEditDatabase(env) {

  if(
    !MESSAGE_EDIT.enabled ||
    !MESSAGE_EDIT.allowProductionWrites ||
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

          editMessage(message) {

            if(writes.length >= 1) {
              throw new Error("EDIT_WRITE_LIMIT");
            }

            writes.push(buildMessageEditWrite({

              ...message,

              projectId:env.FIREBASE_PROJECT_ID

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
