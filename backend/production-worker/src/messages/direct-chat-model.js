import {
  createDirectChatId
} from "./direct-chat-id.js";

export async function createDirectChat({

  authenticatedUid,

  recipientUid

}) {

  const id = await createDirectChatId(

    authenticatedUid,

    recipientUid

  );

  return {

    id,

    type:"direct",

    members:[
      authenticatedUid,
      recipientUid
    ].sort(),

    active:true,

    schemaVersion:2

  };

}
