import {
  getDirectChatRecipient
} from "./membership.js";

import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeReceipt({

  transaction,

  authenticatedUid,

  chatId,

  messageId,

  type

}) {

  const chat =
    await transaction.readChat(chatId);

  const otherUid = getDirectChatRecipient(

    chat,

    authenticatedUid

  );

  const recipient =
    await transaction.readSafetyContext(
      authenticatedUid
    );

  const sender =
    await transaction.readSafetyContext(
      otherUid
    );

  const relationship =
    await transaction.readRelationship(
      authenticatedUid,
      otherUid
    );

  if(
    recipient?.uid !== authenticatedUid ||
    sender?.uid !== otherUid ||
    !canCommunicate({

      sender:recipient,

      recipient:sender,

      relationship,

      action:"message"

    })
  ) {
    throw new Error("ACCESS_DENIED");
  }

  const message =
    await transaction.readMessage(
      chatId,messageId
    );

  if(
    !message ||
    message.id !== messageId ||
    message.chatId !== chatId ||
    message.senderUid !== otherUid ||
    message.deleted !== false
  ) {
    throw new Error("RECEIPT_NOT_ALLOWED");
  }

  if(
    type === "seen" &&
    (
      recipient.privacy?.readReceipts !== true ||
      sender.privacy?.readReceipts !== true
    )
  ) {

    return {
      allowed:false,
      reason:"PRIVACY_DISABLED"
    };

  }

  return {

    allowed:true,

    message,

    recipientUid:authenticatedUid

  };

}
