import {
  receiptPath
} from "./receipt-path.js";

import {
  readTransactionDocument
} from "./reader.js";

export function createReceiptReader(
  env,
  transaction
) {

  return {

    async readReceipt(chatId,messageId) {

      const record =
        await readTransactionDocument(

          env,

          receiptPath(chatId,messageId),

          transaction

        );

      if(!record) {
        return null;
      }

      if(
        record.chatId !== chatId ||
        record.messageId !== messageId ||
        !["delivered","seen"].includes(
          record.status
        )
      ) {
        throw new Error("INVALID_RECEIPT_RECORD");
      }

      return record;

    }

  };

}
