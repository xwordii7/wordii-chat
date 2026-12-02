import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

import {
  validateMessageAction
} from "./message-actions-validation.js";

import {
  authorizeMessageAction
} from "./message-action-access.js";

import {
  prepareMessageDeletion
} from "./message-delete-state.js";

import {
  prepareMessageReaction
} from "./message-reaction-state.js";

export async function applyMessageAction({

  database,

  authenticatedUid,

  body

}) {

  if(

    !MESSAGE_ACTIONS.enabled ||

    !MESSAGE_ACTIONS.allowProductionWrites

  ) {

    throw new Error("MESSAGING_DISABLED");

  }

  if(!authenticatedUid) {

    throw new Error("UNAUTHORIZED");

  }

  const request = validateMessageAction(body);

  return database.runTransaction(async transaction=>{

    const {message} = await authorizeMessageAction({

      transaction,

      authenticatedUid,

      request

    });

    if(request.action === "delete") {

      if(message.type !== "text") {

        throw new Error("INVALID_REQUEST");

      }

      const state = prepareMessageDeletion({

        message,

        authenticatedUid

      });

      if(state.changed) {

        await transaction.deleteMessage({

          chatId:request.chatId,

          messageId:request.messageId,

          state

        });

      }

      return {

        success:true,

        chatId:request.chatId,

        messageId:request.messageId,

        deleted:true,

        changed:state.changed

      };

    }

    const state = prepareMessageReaction({

      message,

      authenticatedUid,

      reaction:request.reaction

    });

    await transaction.writeReaction(state);

    return {

      success:true,

      chatId:request.chatId,

      messageId:request.messageId,

      reaction:state.reaction

    };

  });

}
