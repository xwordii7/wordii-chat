import {
  MESSAGE_HISTORY
} from "./history-config.js";

export function validateHistoryRequest(body) {

  if(
    !body ||
    typeof body.chatId !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(body.chatId)
  ) {
    throw new Error("INVALID_CHAT");
  }

  const limit =
    body.limit ?? MESSAGE_HISTORY.defaultPageSize;

  if(
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > MESSAGE_HISTORY.maxPageSize
  ) {
    throw new Error("INVALID_PAGE_SIZE");
  }

  const cursor = body.cursor ?? null;

  if(cursor !== null) {

    if(
      typeof cursor !== "object" ||
      typeof cursor.id !== "string" ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(cursor.id) ||
      typeof cursor.createdAt !== "string" ||
      !Number.isFinite(Date.parse(cursor.createdAt))
    ) {
      throw new Error("INVALID_CURSOR");
    }

  }

  return {

    chatId:body.chatId,

    limit,

    cursor

  };

}
