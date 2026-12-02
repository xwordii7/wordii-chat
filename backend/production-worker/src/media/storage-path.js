export function createMediaStoragePath({

  chatId,

  ownerUid

}) {

  if(
    typeof chatId !== "string" ||
    !/^dm_[a-f0-9]{64}$/.test(chatId) ||
    typeof ownerUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(ownerUid) ||
    /^__.*__$/.test(ownerUid)
  ) {

    throw new Error("INVALID_STORAGE_PATH");

  }

  const mediaId = crypto.randomUUID();

  return {

    mediaId,

    path:`v2-private-media/${chatId}/${ownerUid}/${mediaId}`

  };

}
