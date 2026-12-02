import {
  getDirectChatRecipient
} from "./membership.js";

import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeMessageAction({

  transaction,

  authenticatedUid,

  request

}) {

  const chat = await transaction.readChat(
    request.chatId
  );

  const recipientUid = getDirectChatRecipient(
    chat,authenticatedUid
  );

  const sender = await transaction.readSafetyContext(
    authenticatedUid
  );

  const recipient = await transaction.readSafetyContext(
    recipientUid
  );

  const relationship =
    await transaction.readRelationship(
      authenticatedUid,recipientUid
    );

  if(

    !sender ||
    !recipient ||
    !relationship ||
    !canCommunicate({
      sender,
      recipient,
      relationship,
      action:"message"
    })

  ) {

    throw new Error("ACCESS_DENIED");

  }

  const message = await transaction.readMessage(

    request.chatId,

    request.messageId

  );

  if(

    !message ||

    message.id !== request.messageId ||

    message.chatId !== request.chatId ||

    !chat.members.includes(message.senderUid)

  ) {

    throw new Error("ACCESS_DENIED");

  }

  if(

    request.action === "delete" &&

    message.senderUid !== authenticatedUid

  ) {

    throw new Error("ACCESS_DENIED");

  }

  return {

    chat,

    message,

    recipientUid

  };

}
