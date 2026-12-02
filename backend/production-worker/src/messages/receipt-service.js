import {
  MESSAGE_RECEIPTS
} from "./receipt-config.js";

import {
  validateReceiptRequest
} from "./receipt-validation.js";

import {
  authorizeReceipt
} from "./receipt-access.js";

import {
  calculateReceiptTransition
} from "./receipt-state.js";

export async function updateMessageReceipts({

  database,

  authenticatedUid,

  body

}) {

  if(!MESSAGE_RECEIPTS.enabled) {
    throw new Error("MESSAGING_DISABLED");
  }

  if(!authenticatedUid) {
    throw new Error("UNAUTHORIZED");
  }

  const request =
    validateReceiptRequest(body);

  return database.runTransaction(async tx=>{

    const pending = [];

    for(const messageId of request.messageIds) {

      const access = await authorizeReceipt({

        transaction:tx,

        authenticatedUid,

        chatId:request.chatId,

        messageId,

        type:request.type

      });

      if(!access.allowed) {
        continue;
      }

      const existing = await tx.readReceipt(

        request.chatId,

        messageId

      );

      if(
        existing &&
        existing.recipientUid !== authenticatedUid
      ) {
        throw new Error("ACCESS_DENIED");
      }

      const transition =
        calculateReceiptTransition({

          currentStatus:
            existing?.status ?? "sent",

          requestedStatus:request.type

        });

      if(!transition.changed) {
        continue;
      }

      pending.push({

        chatId:request.chatId,

        messageId,

        recipientUid:authenticatedUid,

        transition,

        existing

      });

    }

    for(const receipt of pending) {

      await tx.writeReceipt(receipt);

    }

    return {

      success:true,

      chatId:request.chatId

    };

  });

}
