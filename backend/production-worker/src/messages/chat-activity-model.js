import {
  buildChatPreview
} from "./chat-preview.js";

export function createChatActivity({

  chat,

  message

}) {

  if(

    !chat ||

    !message ||

    chat.id !== message.chatId ||

    chat.active !== true ||

    !Array.isArray(chat.members) ||

    chat.members.length !== 2 ||

    !chat.members.includes(message.senderUid)

  ) {

    throw new Error("INVALID_CHAT_ACTIVITY");

  }

  const preview = buildChatPreview({

    message,

    ownerUid:message.senderUid,

    chatId:chat.id

  });

  return {

    chatId:chat.id,

    lastMessageId:message.id,

    lastSenderUid:message.senderUid,

    lastMessageType:message.type,

    lastMessageText:preview.text,

    schemaVersion:2

  };

}
