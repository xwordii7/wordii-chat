import {
  RECEIPT_READ
} from "./receipt-read-config.js";

import {
  validateReceiptRead
} from "./receipt-read-validation.js";

import {
  authorizeHistory
} from "./history-access.js";

import {
  buildPublicReceipt
} from "./receipt-response.js";

export async function getMessageReceipts({

  database,

  authenticatedUid,

  body

}) {

  if(!RECEIPT_READ.enabled) {
    throw new Error("MESSAGING_DISABLED");
  }

  const request = validateReceiptRead(body);

  return database.runReadTransaction(async tx=>{

    const access = await authorizeHistory({

      repository:tx,

      authenticatedUid,

      chatId:request.chatId

    });

    const sender =
      await tx.readSafetyContext(
        authenticatedUid
      );

    const recipient =
      await tx.readSafetyContext(
        access.recipientUid
      );

    const receipts = [];

    for(const messageId of request.messageIds) {

      const message = await tx.readMessage(

        request.chatId,

        messageId

      );

      if(
        !message ||
        message.id !== messageId ||
        message.chatId !== request.chatId ||
        message.senderUid !== authenticatedUid ||
        message.deleted !== false
      ) {
        continue;
      }

      const receipt = await tx.readReceipt(

        request.chatId,

        messageId

      );

      const result = buildPublicReceipt({

        message,

        receipt,

        authenticatedUid,

        sender,

        recipient

      });

      if(result) {
        receipts.push(result);
      }

    }

    return {

      success:true,

      chatId:request.chatId,

      receipts

    };

  });

}
