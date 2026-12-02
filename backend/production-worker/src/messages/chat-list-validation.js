import {
  CHAT_LIST
} from "./chat-list-config.js";

export function validateChatListRequest(body) {

  const limit =
    body?.limit ?? CHAT_LIST.defaultPageSize;

  if(
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > CHAT_LIST.maxPageSize
  ) {
    throw new Error("INVALID_PAGE_SIZE");
  }

  return {limit};

}
