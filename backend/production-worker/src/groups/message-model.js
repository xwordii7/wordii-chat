export function createGroupMessage({

  groupId,
  authenticatedUid,
  text

}) {

  if(

    typeof groupId !== "string" ||

    !/^grp_[a-f0-9-]{36}$/.test(groupId) ||

    !authenticatedUid ||

    typeof text !== "string"

  ) {

    throw new Error("INVALID_MESSAGE");

  }

  text = text.trim();

  if(!text || text.length > 4000) {

    throw new Error("INVALID_MESSAGE");

  }

  return {

    id:crypto.randomUUID(),

    chatId:groupId,

    senderUid:authenticatedUid,

    type:"text",

    text,

    replyTo:null,

    edited:false,

    deleted:false,

    createdAt:Date.now(),

    schemaVersion:2

  };

}
