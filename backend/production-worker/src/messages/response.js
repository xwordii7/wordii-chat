export function buildMessageResponse(message) {

  if(!message?.id || !message.chatId) {

    throw new Error("MESSAGE_UNAVAILABLE");

  }

  const deleted = message.deleted !== false;

  return {

    id:message.id,

    chatId:message.chatId,

    senderUid:message.senderUid,

    type:message.type,

    text:deleted
      ? null
      : message.text,

    replyTo:deleted
      ? null
      : message.replyTo,

    createdAt:message.createdAt,

    editedAt:message.editedAt ?? null,

    edited:message.edited === true,

    deleted

  };

}
