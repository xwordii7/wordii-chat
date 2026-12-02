import {
  CHAT_ACTIVITY
} from "./chat-activity-config.js";

import {
  createChatActivity
} from "./chat-activity-model.js";

import {
  incrementUnreadCount
} from "./unread-counter.js";

export async function prepareMessageActivity({

  transaction,

  chat,

  message,

  recipientUid

}) {

  if(

    !CHAT_ACTIVITY.enabled ||

    !CHAT_ACTIVITY.allowProductionWrites

  ) {

    throw new Error("CHAT_ACTIVITY_DISABLED");

  }

  if(

    !chat.members?.includes(recipientUid) ||

    recipientUid === message.senderUid

  ) {

    throw new Error("ACCESS_DENIED");

  }

  const unread = await transaction.readUnread(

    chat.id,

    recipientUid

  );

  const count = incrementUnreadCount({

    currentCount:unread.count,

    senderUid:message.senderUid,

    recipientUid,

    duplicate:false

  });

  const activity = createChatActivity({

    chat,

    message

  });

  return {

    activity,

    unread:{

      chatId:chat.id,

      uid:recipientUid,

      count

    }

  };

}
