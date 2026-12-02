const reasons = [

  "SPAM",

  "HARASSMENT",

  "BULLYING",

  "IMPERSONATION",

  "UNSAFE_CONTENT",

  "CHILD_SAFETY",

  "OTHER"

];

export function createReport({

  reporterUid,
  targetUid,
  messageId=null,
  chatId=null,
  reason,
  description=""

}) {

  if(

    typeof reporterUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(reporterUid) ||
    /^__.*__$/.test(reporterUid) ||

    typeof targetUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(targetUid) ||
    /^__.*__$/.test(targetUid) ||

    reporterUid === targetUid ||

    (chatId !== null &&
      (typeof chatId !== "string" ||
       !/^dm_[a-f0-9]{64}$/.test(chatId))) ||

    (messageId !== null &&
      (chatId === null ||
       typeof messageId !== "string" ||
       !/^[A-Za-z0-9_-]{1,128}$/.test(messageId))) ||

    !reasons.includes(reason) ||

    typeof description !== "string" ||

    description.length > 1000

  ) {

    throw new Error("INVALID_REPORT");

  }

  return {

    id:crypto.randomUUID(),

    reporterUid,

    targetUid,

    messageId,

    chatId,

    reason,

    description:description.trim(),

    status:"PENDING",

    createdAt:Date.now(),

    schemaVersion:2

  };

}
