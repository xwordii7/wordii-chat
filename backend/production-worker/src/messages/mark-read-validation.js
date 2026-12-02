export function validateMarkReadRequest(body) {

  const chatId = body?.chatId;

  const messageId = body?.messageId;

  const validId = value =>

    typeof value === "string" &&

    /^[a-zA-Z0-9_-]{1,128}$/.test(value) &&

    !/^__.*__$/.test(value);

  if(

    !validId(chatId) ||

    !validId(messageId)

  ) {

    throw new Error("INVALID_READ_REQUEST");

  }

  return {

    chatId,

    messageId

  };

}
