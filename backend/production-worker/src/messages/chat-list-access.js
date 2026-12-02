import {
  getDirectChatRecipient
} from "./membership.js";

import {
  canCommunicate
} from "../safety/contact-guard.js";

export async function authorizeChatListItem({

  transaction,

  authenticatedUid,

  chat

}) {

  try {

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

      return null;

    }

    return {

      chatId:chat.id,

      recipientUid,

      type:"direct"

    };

  } catch {

    return null;

  }

}
