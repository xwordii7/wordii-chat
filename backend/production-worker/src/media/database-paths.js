export function mediaRecordPath(chatId,mediaId) {

  if(
    !/^dm_[a-f0-9]{64}$/.test(chatId || "") ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(mediaId || "")
  ) {

    throw new Error("INVALID_MEDIA_ID");

  }

  return `v2Chats/${chatId}/media/${mediaId}`;

}
