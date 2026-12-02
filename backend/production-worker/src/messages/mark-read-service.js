import {
  MARK_READ
} from "./mark-read-config.js";

import {
  CHAT_ACTIVITY
} from "./chat-activity-config.js";

import {
  validateMarkReadRequest
} from "./mark-read-validation.js";

import {
  authorizeMarkRead
} from "./mark-read-access.js";

import {
  calculateReadState
} from "./mark-read-state.js";

export async function markConversationRead({

  database,

  authenticatedUid,

  body

}) {

  if(

    !MARK_READ.enabled ||

    !MARK_READ.allowProductionWrites ||

    !CHAT_ACTIVITY.enabled ||

    !CHAT_ACTIVITY.allowProductionWrites

  ) {

    throw new Error("MESSAGING_DISABLED");

  }

  if(!authenticatedUid) {

    throw new Error("UNAUTHORIZED");

  }

  const request =
    validateMarkReadRequest(body);

  return database.runTransaction(async tx=>{

    const access =
      await authorizeMarkRead({

        transaction:tx,

        authenticatedUid,

        ...request

      });

    const unread = await tx.readUnread(

      request.chatId,

      authenticatedUid

    );

    const state = calculateReadState({

      chat:access.chat,

      message:access.message,

      unread,

      ownerUid:authenticatedUid

    });

    if(state.changed) {

      await tx.markRead({

        chatId:request.chatId,

        uid:authenticatedUid,

        count:state.count,

        lastReadMessageId:
          state.lastReadMessageId

      });

    }

    return {

      success:true,

      chatId:request.chatId,

      changed:state.changed,

      unreadCount:state.count

    };

  });

}
