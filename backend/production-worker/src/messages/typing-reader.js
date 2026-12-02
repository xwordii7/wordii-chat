import {
  typingPath
} from "./typing-path.js";

import {
  readTransactionDocument
} from "./reader.js";

export function createTypingReader(
  env,
  transaction
) {

  return {

    async readTyping(chatId,uid) {

      const record =
        await readTransactionDocument(

          env,

          typingPath(chatId,uid),

          transaction

        );

      if(!record) return null;

      if(
        record.chatId !== chatId ||
        record.uid !== uid ||
        typeof record.typing !== "boolean" ||
        !Number.isFinite(record.updatedAt) ||
        !Number.isFinite(record.expiresAt)
      ) {

        throw new Error("INVALID_TYPING_RECORD");

      }

      return record;

    }

  };

}
