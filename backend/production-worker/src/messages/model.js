import {
  createMessageId
} from "./id.js";

export function createMessageDocument({
  authenticatedUid,
  validatedMessage
}) {

  if(
    !authenticatedUid ||
    !validatedMessage
  ) {
    throw new Error("INVALID_MESSAGE_CONTEXT");
  }

  return {

    id:createMessageId(),

    chatId:validatedMessage.chatId,

    senderUid:authenticatedUid,

    type:validatedMessage.type,

    text:validatedMessage.text,

    replyTo:validatedMessage.replyTo,

    createdAt:Date.now(),

    editedAt:null,

    edited:false,

    deleted:false,

    schemaVersion:2

  };

}
