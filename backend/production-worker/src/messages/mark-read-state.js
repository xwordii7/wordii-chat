import {
  CHAT_ACTIVITY
} from "./chat-activity-config.js";

export function calculateReadState({

  chat,

  message,

  unread,

  ownerUid

}) {

  if(

    !chat ||

    !message ||

    !unread ||

    chat.id !== message.chatId ||

    unread.chatId !== chat.id ||

    unread.uid !== ownerUid ||

    !Number.isSafeInteger(unread.count) ||

    unread.count < 0 ||

    unread.count > CHAT_ACTIVITY.maxUnreadCount

  ) {

    throw new Error("INVALID_READ_STATE");

  }

  if(chat.lastMessageId !== message.id) {

    return {

      changed:false,

      count:unread.count,

      reason:"NEWER_ACTIVITY_EXISTS"

    };

  }

  return {

    changed:unread.count !== 0,

    count:0,

    lastReadMessageId:message.id

  };

}
