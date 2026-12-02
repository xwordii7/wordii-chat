import {
  getDirectChatRecipient
} from "./membership.js";

import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeHistory({
  repository,
  authenticatedUid,
  chatId
}) {

  if(!authenticatedUid) {
    throw new Error("UNAUTHORIZED");
  }

  const chat = await repository.readChat(chatId);

  const recipientUid = getDirectChatRecipient(

    chat,

    authenticatedUid

  );

  const sender = await repository.readSafetyContext(
    authenticatedUid
  );

  const recipient = await repository.readSafetyContext(
    recipientUid
  );

  const relationship = await repository.readRelationship(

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

    allowed:true,

    chatId,

    recipientUid

  };

}
