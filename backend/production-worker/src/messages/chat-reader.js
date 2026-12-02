import {
  chatPath,
  messagePath
} from "./paths.js";

import {
  readTransactionDocument
} from "./reader.js";

export function createChatReader(
  env,
  transaction
) {

  return {

    async readChat(chatId) {

      return readTransactionDocument(

        env,

        chatPath(chatId),

        transaction

      );

    },

    async readMessage(chatId,messageId) {

      const message =
        await readTransactionDocument(

          env,

          messagePath(chatId,messageId),

          transaction

        );

      if(!message) {
        return null;
      }

      if(
        message.id !== messageId ||
        message.chatId !== chatId
      ) {
        throw new Error("MESSAGE_MISMATCH");
      }

      return message;

    }

  };

}
