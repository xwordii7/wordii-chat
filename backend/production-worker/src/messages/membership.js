export function getDirectChatRecipient(
  chat,
  authenticatedUid
) {

  if(
    !chat ||
    chat.type !== "direct" ||
    chat.active !== true ||
    !Array.isArray(chat.members) ||
    chat.members.length !== 2
  ) {
    throw new Error("CHAT_UNAVAILABLE");
  }

  if(
    !chat.members.every(uid=>
      typeof uid === "string" &&
      /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&
      !/^__.*__$/.test(uid)
    ) ||
    new Set(chat.members).size !== 2
  ) {
    throw new Error("INVALID_CHAT_MEMBERS");
  }

  if(!chat.members.includes(authenticatedUid)) {

    throw new Error("ACCESS_DENIED");

  }

  return chat.members.find(
    uid=>uid !== authenticatedUid
  );

}
