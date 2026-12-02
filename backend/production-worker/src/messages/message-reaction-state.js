import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

export function prepareMessageReaction({

  message,

  authenticatedUid,

  reaction

}) {

  if(
    !MESSAGE_ACTIONS.enabled ||
    !MESSAGE_ACTIONS.reactions ||
    !MESSAGE_ACTIONS.allowProductionWrites
  ) {

    throw new Error("MESSAGING_DISABLED");

  }

  if(
    !message ||
    message.deleted !== false ||
    !authenticatedUid
  ) {

    throw new Error("ACCESS_DENIED");

  }

  if(

    reaction !== null &&

    !MESSAGE_ACTIONS.allowedReactions.includes(
      reaction
    )

  ) {

    throw new Error("INVALID_REQUEST");

  }

  return {

    messageId:message.id,

    chatId:message.chatId,

    actorUid:authenticatedUid,

    reaction,

    remove:reaction === null

  };

}
