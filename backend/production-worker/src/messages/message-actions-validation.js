import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

export function validateMessageAction(body) {

  const validId = value =>
    typeof value === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(value);

  if(
    !body ||
    !validId(body.chatId) ||
    !validId(body.messageId)
  ) {

    throw new Error("INVALID_REQUEST");

  }

  if(body.action === "delete") {

    return {

      chatId:body.chatId,

      messageId:body.messageId,

      action:"delete"

    };

  }

  if(body.action === "react") {

    if(

      body.reaction !== null &&

      !MESSAGE_ACTIONS.allowedReactions.includes(
        body.reaction
      )

    ) {

      throw new Error("INVALID_REQUEST");

    }

    return {

      chatId:body.chatId,

      messageId:body.messageId,

      action:"react",

      reaction:body.reaction

    };

  }

  throw new Error("INVALID_REQUEST");

}
