import {
  MESSAGE_COLLECTIONS as C
} from "./collections.js";

function validateId(value) {

  if(
    typeof value !== "string" ||
    !value ||
    value.length > 128 ||
    value.includes("/") ||
    value === "." ||
    value === ".." ||
    /^__.*__$/.test(value)
  ) {
    throw new Error("INVALID_DOCUMENT_ID");
  }

  return value;

}

export function chatPath(chatId) {

  if(typeof chatId !== "string" ||
     !/^dm_[a-f0-9]{64}$/.test(chatId)) {
    throw new Error("INVALID_CHAT");
  }

  return `${C.chats}/${validateId(chatId)}`;

}

export function messagePath(chatId,messageId) {

  return `${chatPath(chatId)}/${C.messages}/${validateId(messageId)}`;

}

export function accountSafetyPath(uid) {

  return `${C.accountSafety}/${validateId(uid)}`;

}
