import { CHAT_ACTIVITY } from "./chat-activity-config.js";
import { createActivityBuffer } from "./activity-buffer.js";
import { createUnreadReader } from "./unread-reader.js";

import {
  MESSAGE_DATABASE
} from "./database-config.js";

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
  createRequestReader
} from "./request-reader.js";

import {
  createMessageWriteBuffer
} from "./write-buffer.js";

export function createMessageDatabase(env) {

  if(
    !MESSAGE_DATABASE.enabled ||
    !MESSAGE_DATABASE.allowProductionWrites ||
    env.MESSAGING_ENABLED !== "true"
  ) {
    throw new Error("MESSAGING_DISABLED");
  }

  const database = createMigrationDatabase(env);

  return {

    async runTransaction(operation) {

      const transaction = await database.begin();

      const buffer = createMessageWriteBuffer(
        env.FIREBASE_PROJECT_ID
      );

      const activityBuffer = createActivityBuffer(
        env.FIREBASE_PROJECT_ID
      );

      try {

        const result = await operation({

          ...createChatReader(env,transaction),

          ...createSafetyReader(env,transaction),

          ...createRelationshipReader(env,transaction),

          ...createRequestReader(env,transaction),

          ...createUnreadReader(env,transaction),

          prepareActivity:activityBuffer.prepare,

          createMessage:buffer.createMessage,

          createRequest:buffer.createRequest,

          updateRateLimit:buffer.updateRateLimit

        });

        const messageWrites = buffer.finish();
        const activityWrites = activityBuffer.finish();

        const writes = [
          ...messageWrites,
          ...activityWrites
        ];

        if(result.duplicate === true) {

          if(writes.length !== 0) {
            throw new Error("UNEXPECTED_WRITES");
          }

          await database.rollback(transaction);

          return result;

        }

        if(
          messageWrites.length !== 3 ||
          activityWrites.length !== (
            CHAT_ACTIVITY.enabled ? 2 : 0
          )
        ) {
          throw new Error("INCOMPLETE_TRANSACTION");
        }

        const commit = await database.commit(
          transaction,
          writes
        );

        return {

          ...result,

          committedAt:commit?.commitTime ?? null,

          createdAt:
            commit?.writeResults?.[0]
              ?.transformResults?.[0]
              ?.timestampValue ?? null

        };

      } catch(error) {

        buffer.discard();
        activityBuffer.discard();

        try {

          await database.rollback(transaction);

        } catch {}

        throw error;

      }

    }

  };

}
