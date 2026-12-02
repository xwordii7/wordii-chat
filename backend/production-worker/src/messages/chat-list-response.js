export function buildChatListResponse(items) {

  if(!Array.isArray(items)) {

    throw new Error("INVALID_CHAT_LIST");

  }

  const conversations = [];
  const seen = new Set();

  for(const item of items) {

    if(

      !item ||

      !/^dm_[a-f0-9]{64}$/.test(item.chatId) ||

      typeof item.recipientUid !== "string" ||

      !item.recipientUid ||

      item.type !== "direct" ||

      seen.has(item.chatId)

    ) continue;

    seen.add(item.chatId);

    const unreadCount = Number.isInteger(
      item.unreadCount
    )
      ? Math.max(0,Math.min(9999,item.unreadCount))
      : 0;

    const last = item.lastMessage;

    conversations.push({

      chatId:item.chatId,

      recipientUid:item.recipientUid,

      type:"direct",

      unreadCount,

      createdAt:Number.isFinite(item.createdAt)
        ? item.createdAt
        : null,

      lastMessage:last ? {

        text:typeof last.text === "string"
          ? last.text.slice(0,100)
          : "",

        createdAt:Number.isFinite(last.createdAt)
          ? last.createdAt
          : null,

        outgoing:last.outgoing === true

      } : null

    });

  }

  conversations.sort((a,b)=>{

    const first =
      a.lastMessage?.createdAt ?? a.createdAt ?? 0;

    const second =
      b.lastMessage?.createdAt ?? b.createdAt ?? 0;

    return second-first ||
      a.chatId.localeCompare(b.chatId);

  });

  return {

    success:true,

    conversations

  };

}
