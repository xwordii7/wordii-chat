import {
  getDirectChatRecipient
} from "./membership.js";

import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeTyping({

  transaction,

  authenticatedUid,

  chatId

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

  return {

    allowed:

      sender.privacy?.showTyping === true &&

      recipient.privacy?.showTyping === true,

    senderUid:authenticatedUid,

    recipientUid

  };

}
