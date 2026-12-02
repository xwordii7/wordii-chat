import {
  MESSAGE_EDIT
} from "./edit-config.js";

import {
  validateEditRequest
} from "./edit-validation.js";

import {
  authorizeMessageEdit
} from "./edit-access.js";

export async function editMessage({

  database,

  authenticatedUid,

  body

}) {

  if(

    !MESSAGE_EDIT.enabled ||

    !MESSAGE_EDIT.allowProductionWrites

  ) {

    throw new Error("MESSAGING_DISABLED");

  }

  if(!authenticatedUid) {

    throw new Error("UNAUTHORIZED");

  }

  const request =
    validateEditRequest(body);

  return database.runTransaction(async tx=>{

    const message =
      await authorizeMessageEdit({

        transaction:tx,

        authenticatedUid,

        chatId:request.chatId,

        messageId:request.messageId

      });

    if(message.text === request.text) {

      return {

        success:true,

        changed:false,

        chatId:request.chatId,

        messageId:request.messageId

      };

    }

    await tx.editMessage({

      chatId:request.chatId,

      messageId:request.messageId,

      text:request.text

    });

    return {

      success:true,

      changed:true,

      chatId:request.chatId,

      messageId:request.messageId

    };

  });

}
