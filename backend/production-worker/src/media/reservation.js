export function reserveMediaRecord({

  record,

  authenticatedUid,

  chatId,

  mediaId,

  now=Date.now()

}) {

  if(

    !record ||

    record.senderUid !== authenticatedUid ||

    record.chatId !== chatId ||

    record.id !== mediaId

  ) {

    throw new Error("ACCESS_DENIED");

  }

  if(
    record.status !== "PENDING_UPLOAD" ||
    !Number.isSafeInteger(record.expiresAt) ||
    record.expiresAt <= now
  ) {

    throw new Error("UPLOAD_UNAVAILABLE");

  }

  if(record.leaseId) {

    throw new Error("UPLOAD_ALREADY_RESERVED");

  }

  return {

    leaseId:crypto.randomUUID(),

    leaseExpiresAt:Math.min(now+180000,record.expiresAt),

    reservedAt:now

  };

}
