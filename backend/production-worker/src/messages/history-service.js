import {
  attachMessageReactions
} from "./reaction-history.js";

import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

import {
  MESSAGE_HISTORY
} from "./history-config.js";

import {
  validateHistoryRequest
} from "./history-validation.js";

import {
  authorizeHistory
} from "./history-access.js";

import {
  buildHistoryResponse
} from "./history-response.js";

export async function getConversationHistory({
  database,
  authenticatedUid,
  body
}) {

  if(!MESSAGE_HISTORY.enabled) {
    throw new Error("MESSAGING_DISABLED");
  }

  const request = validateHistoryRequest(body);

  return database.runReadTransaction(async tx=>{

    await authorizeHistory({

      repository:tx,

      authenticatedUid,

      chatId:request.chatId

    });

    const documents =
      await tx.readMessageHistory(request);

    const response = buildHistoryResponse({

      chatId:request.chatId,

      documents,

      limit:request.limit

    });

    if(!MESSAGE_ACTIONS.enabled ||
       !MESSAGE_ACTIONS.reactions) {

      return response;

    }

    const chat = await tx.readChat(request.chatId);

    if(
      !chat ||
      chat.active !== true ||
      !Array.isArray(chat.members) ||
      chat.members.length !== 2 ||
      !chat.members.includes(authenticatedUid)
    ) {

      throw new Error("ACCESS_DENIED");

    }

    return {

      ...response,

      messages:await attachMessageReactions({

        transaction:tx,

        messages:response.messages,

        chatId:request.chatId,

        members:chat.members,

        authenticatedUid

      })

    };

  });

}
