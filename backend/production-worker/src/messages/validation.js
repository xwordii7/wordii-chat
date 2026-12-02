import {
  MESSAGE_CONFIG
} from "./config.js";

export function validateTextMessage(body) {

  if(
    !body ||
    typeof body.text !== "string"
  ) {
    throw new Error("INVALID_MESSAGE");
  }

  const text = body.text.trim();

  if(
    !text ||
    text.length > MESSAGE_CONFIG.maxTextLength
  ) {
    throw new Error("INVALID_MESSAGE_LENGTH");
  }

  const chatId = body.chatId;

  if(
    typeof chatId !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(chatId)
  ) {
    throw new Error("INVALID_CHAT");
  }

  const replyTo = body.replyTo ?? null;

  if(
    replyTo !== null &&
    (
      typeof replyTo !== "string" ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(replyTo)
    )
  ) {
    throw new Error("INVALID_REPLY");
  }

  return {

    chatId,

    type:"text",

    text,

    replyTo

  };

}
