import {
  MARK_READ
} from "./mark-read-config.js";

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
  createUnreadReader
} from "./unread-reader.js";

import {
  buildMarkReadWrite
} from "./mark-read-writes.js";

export function createMarkReadDatabase(env) {

  if(

    !MARK_READ.enabled ||

    !MARK_READ.allowProductionWrites ||

    env.MESSAGING_ENABLED !== "true"

  ) {

    throw new Error("MESSAGING_DISABLED");

  }

  const database =
    createMigrationDatabase(env);

  return {

    async runTransaction(operation) {

      const transaction =
        await database.begin();

      const writes = [];

      try {

        const result = await operation({

          ...createChatReader(
            env,transaction
          ),

          ...createSafetyReader(
            env,transaction
          ),

          ...createRelationshipReader(
            env,transaction
          ),

          ...createUnreadReader(
            env,transaction
          ),

          markRead(data) {

            if(writes.length !== 0) {

              throw new Error("READ_WRITE_LIMIT");

            }

            writes.push(buildMarkReadWrite({

              projectId:env.FIREBASE_PROJECT_ID,

              ...data

            }));

          }

        });

        if(
          writes.length !==
          (result.changed ? 1 : 0)
        ) {

          throw new Error("INCOMPLETE_TRANSACTION");

        }

        if(writes.length) {

          await database.commit(

            transaction,

            writes

          );

        } else {

          await database.rollback(
            transaction
          );

        }

        return result;

      } catch(error) {

        try {

          await database.rollback(
            transaction
          );

        } catch {}

        throw error;

      }

    }

  };

}
