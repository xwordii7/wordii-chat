import {
  DIRECT_CHAT
} from "./direct-chat-config.js";

import {
  authorizeDirectChat
} from "./direct-chat-access.js";

import {
  createDirectChat
} from "./direct-chat-model.js";

export async function openDirectChat({

  database,

  authenticatedUid,

  body

}) {

  if(

    !DIRECT_CHAT.enabled ||

    !DIRECT_CHAT.allowProductionWrites

  ) {

    throw new Error("MESSAGING_DISABLED");

  }

  if(!authenticatedUid) {

    throw new Error("UNAUTHORIZED");

  }

  const recipientUid = body?.recipientUid;

  if(

    typeof recipientUid !== "string" ||

    !/^[a-zA-Z0-9_-]{1,128}$/.test(recipientUid) ||

    /^__.*__$/.test(recipientUid) ||
    recipientUid === authenticatedUid

  ) {

    throw new Error("INVALID_CHAT_MEMBERS");

  }

  return database.runTransaction(async tx=>{

    const access = await authorizeDirectChat({

      transaction:tx,

      authenticatedUid,

      recipientUid

    });

    const chat = await createDirectChat({

      authenticatedUid,

      recipientUid

    });

    const existing = await tx.readChat(chat.id);

    if(existing) {

      if(

        existing.id !== chat.id ||
        existing.type !== "direct" ||

        existing.active !== true ||

        !Array.isArray(existing.members) ||

        existing.members.length !== 2 ||

        !access.members.every(
          uid=>existing.members.includes(uid)
        )

      ) {

        throw new Error("ACCESS_DENIED");

      }

      return {

        success:true,

        chatId:chat.id,

        created:false

      };

    }

    await tx.createChat(chat);

    return {

      success:true,

      chatId:chat.id,

      created:true

    };

  });

}
