import {
  CHAT_ACTIVITY
} from "./chat-activity-config.js";

export async function buildConversationMetadata({

  transaction,

  chat,

  authenticatedUid

}) {

  if(

    !chat ||

    chat.active !== true ||

    !Array.isArray(chat.members) ||

    chat.members.length !== 2 ||

    !chat.members.includes(authenticatedUid)

  ) {

    throw new Error("ACCESS_DENIED");

  }

  const metadata = {

    lastMessage:null,

    unreadCount:0,

    createdAt:null

  };

  function timestamp(value) {

    const time = typeof value === "number"
      ? value
      : Date.parse(value);

    return Number.isFinite(time) && time > 0
      ? time
      : null;

  }

  metadata.createdAt = timestamp(chat.createdAt);

  if(!CHAT_ACTIVITY.enabled) {

    return metadata;

  }

  if(chat.lastMessageId) {

    const message = await transaction.readMessage(

      chat.id,

      chat.lastMessageId

    );

    if(

      message &&

      message.chatId === chat.id &&

      message.id === chat.lastMessageId &&

      chat.members.includes(message.senderUid)

    ) {

      const labels = {

        image:"Photo",

        video:"Video",

        audio:"Voice message"

      };

      const text = message.deleted === true

        ? "Message deleted"

        : message.type === "text"

          ? String(message.text ?? "")
              .replace(/\s+/g," ")
              .trim()
              .slice(0,100)

          : labels[message.type] || "New message";

      metadata.lastMessage = {

        text,

        createdAt:timestamp(message.createdAt),

        outgoing:
          message.senderUid === authenticatedUid

      };

    }

  }

  const unread = await transaction.readUnread(

    chat.id,

    authenticatedUid

  );

  metadata.unreadCount =
    Number.isSafeInteger(unread?.count)
      ? Math.max(0,Math.min(9999,unread.count))
      : 0;

  return metadata;

}
