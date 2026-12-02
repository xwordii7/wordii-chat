import {
  RECEIPT_READ
} from "./receipt-read-config.js";

export function validateReceiptRead(body) {

  const validId = value=>

    typeof value === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(value);

  if(
    !body ||
    !validId(body.chatId) ||
    !Array.isArray(body.messageIds) ||
    body.messageIds.length < 1 ||
    body.messageIds.length >
      RECEIPT_READ.maxBatchSize ||
    !body.messageIds.every(validId)
  ) {
    throw new Error("INVALID_RECEIPT_REQUEST");
  }

  return {

    chatId:body.chatId,

    messageIds:[
      ...new Set(body.messageIds)
    ]

  };

}
