import {
  MESSAGE_EDIT
} from "./edit-config.js";

import {
  getDirectChatRecipient
} from "./membership.js";

import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeMessageEdit({

  transaction,

  authenticatedUid,

  chatId,

  messageId

}) {

  const chat =
    await transaction.readChat(chatId);

  const recipientUid =
    getDirectChatRecipient(
      chat,
      authenticatedUid
    );

  const sender =
    await transaction.readSafetyContext(
      authenticatedUid
    );

  const recipient =
    await transaction.readSafetyContext(
      recipientUid
    );

  const relationship =
    await transaction.readRelationship(

      authenticatedUid,

      recipientUid

    );

  if(

    sender?.uid !== authenticatedUid ||

    recipient?.uid !== recipientUid ||

    !canCommunicate({

      sender,

      recipient,

      relationship,

      action:"message"

    })

  ) {

    throw new Error("ACCESS_DENIED");

  }

  const message =
    await transaction.readMessage(

      chatId,

      messageId

    );

  if(

    !message ||

    message.id !== messageId ||

    message.chatId !== chatId ||

    message.senderUid !== authenticatedUid ||

    message.deleted !== false ||

    message.type !== "text"

  ) {

    throw new Error("EDIT_NOT_ALLOWED");

  }

  const createdAt =
    typeof message.createdAt === "number"

      ? message.createdAt

      : Date.parse(message.createdAt);

  const age = Date.now()-createdAt;

  if(

    !Number.isFinite(age) ||

    age < 0 ||

    age > MESSAGE_EDIT.editWindowMs

  ) {

    throw new Error("EDIT_WINDOW_EXPIRED");

  }

  return message;

}
