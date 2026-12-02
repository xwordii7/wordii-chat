import {
  buildMessageResponse
} from "./response.js";

export function buildHistoryResponse({
  chatId,
  documents,
  limit
}) {

  if(!Array.isArray(documents)) {
    throw new Error("INVALID_HISTORY");
  }

  if(documents.some(message=>
    message.chatId !== chatId ||
    !message.id ||
    !Number.isFinite(
      Date.parse(message.cursorTimestamp)
    )
  )) {
    throw new Error("INVALID_HISTORY_DOCUMENT");
  }

  const hasMore = documents.length > limit;

  const page = documents.slice(0,limit);

  const last = page[page.length-1];

  return {

    success:true,

    chatId,

    messages:page
      .map(message=>buildMessageResponse(message))
      .reverse(),

    hasMore,

    nextCursor:hasMore && last
      ? {

          id:last.id,

          createdAt:last.cursorTimestamp

        }
      : null

  };

}
