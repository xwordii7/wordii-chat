import {
  MESSAGE_EDIT
} from "./edit-config.js";

export function validateEditRequest(body) {

  const validId = value=>

    typeof value === "string" &&

    /^[a-zA-Z0-9_-]{1,128}$/.test(value);

  if(

    !body ||

    !validId(body.chatId) ||

    !validId(body.messageId) ||

    typeof body.text !== "string"

  ) {

    throw new Error("INVALID_EDIT_REQUEST");

  }

  const text = body.text.trim();

  if(
    !text ||
    text.length > MESSAGE_EDIT.maxTextLength
  ) {

    throw new Error("INVALID_MESSAGE_TEXT");

  }

  return {

    chatId:body.chatId,

    messageId:body.messageId,

    text

  };

}
