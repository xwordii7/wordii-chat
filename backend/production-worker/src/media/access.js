import {
  getDirectChatRecipient
} from "../messages/membership.js";

import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeMediaUpload({

  transaction,

  authenticatedUid,

  chatId

}) {

  const chat = await transaction.readChat(chatId);

  if (!chat || chat.id !== chatId) {
    throw new Error("ACCESS_DENIED");
  }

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

  if(!canCommunicate({

    sender,

    recipient,

    relationship,

    action:"message"

  })) {

    throw new Error("ACCESS_DENIED");

  }

  return {

    chatId,

    senderUid:authenticatedUid,

    recipientUid

  };

}
