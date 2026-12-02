import {
  createUnreadReader
} from "./unread-reader.js";

import {
  createChatReader
} from "./chat-reader.js";

import {
  CHAT_LIST
} from "./chat-list-config.js";

import {
  createMigrationDatabase
} from "../migration/firestore.js";

import {
  createSafetyReader
} from "./safety-reader.js";

import {
  createRelationshipReader
} from "./relationship-reader.js";

import {
  readChatList
} from "./chat-list-reader.js";

export function createChatListDatabase(env) {

  if(
    !CHAT_LIST.enabled ||
    !CHAT_LIST.allowProductionAccess ||
    env.MESSAGING_ENABLED !== "true"
  ) {
    throw new Error("MESSAGING_DISABLED");
  }

  const database =
    createMigrationDatabase(env);

  return {

    async runReadTransaction(operation) {

      const transaction =
        await database.begin();

      try {

        return await operation({

          ...createSafetyReader(
            env,transaction
          ),

          ...createUnreadReader(env,transaction),

          ...createChatReader(env,transaction),

          ...createRelationshipReader(
            env,transaction
          ),

          readChatList(request) {

            return readChatList(

              env,

              transaction,

              request

            );

          }

        });

      } finally {

        await database.rollback(
          transaction
        );

      }

    }

  };

}
