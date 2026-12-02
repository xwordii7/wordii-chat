import {
  getDirectChatRecipient
} from "./membership.js";

import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeMarkRead({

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

    message.senderUid !== recipientUid

  ) {

    throw new Error("INVALID_READ_MESSAGE");

  }

  return {

    chat,

    message,

    ownerUid:authenticatedUid,

    recipientUid

  };

}
