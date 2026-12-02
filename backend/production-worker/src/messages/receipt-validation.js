import {
  MESSAGE_RECEIPTS
} from "./receipt-config.js";

export function validateReceiptRequest(body) {

  const validId = value=>

    typeof value === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(value);

  if(
    !body ||
    !validId(body.chatId) ||
    !["delivered","seen"].includes(body.type) ||
    !Array.isArray(body.messageIds) ||
    body.messageIds.length < 1 ||
    body.messageIds.length >
      MESSAGE_RECEIPTS.maxBatchSize ||
    !body.messageIds.every(validId)
  ) {
    throw new Error("INVALID_RECEIPT");
  }

  return {

    chatId:body.chatId,

    type:body.type,

    messageIds:[
      ...new Set(body.messageIds)
    ]

  };

}
