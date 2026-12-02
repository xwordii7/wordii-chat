export function checkExistingRequest({
  record,
  uid,
  fingerprint
}) {

  if(!record) {
    return null;
  }

  if(
    record.uid !== uid ||
    record.fingerprint !== fingerprint
  ) {
    throw new Error("REQUEST_CONFLICT");
  }

  if(
    record.status !== "COMMITTED" ||
    !record.messageId ||
    !record.chatId
  ) {
    throw new Error("REQUEST_UNAVAILABLE");
  }

  return {

    success:true,

    duplicate:true,

    messageId:record.messageId,

    chatId:record.chatId

  };

}

export function createRequestRecord({
  uid,
  fingerprint,
  message
}) {

  return {

    uid,

    fingerprint,

    messageId:message.id,

    chatId:message.chatId,

    status:"COMMITTED",

    schemaVersion:2

  };

}
