import {
  unreadPath
} from "./unread-path.js";

import {
  readTransactionDocument
} from "./reader.js";

import {
  CHAT_ACTIVITY
} from "./chat-activity-config.js";

export function createUnreadReader(env,transaction) {

  return {

    async readUnread(chatId,uid) {

      const record =
        await readTransactionDocument(

          env,

          unreadPath(chatId,uid),

          transaction

        );

      if(!record) {

        return {

          chatId,

          uid,

          count:0

        };

      }

      if(

        record.chatId !== chatId ||

        record.uid !== uid ||

        !Number.isSafeInteger(record.count) ||

        record.count < 0 ||

        record.count > CHAT_ACTIVITY.maxUnreadCount

      ) {

        throw new Error("INVALID_UNREAD_STATE");

      }

      return record;

    }

  };

}
