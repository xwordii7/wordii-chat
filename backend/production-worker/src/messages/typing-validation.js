export function validateTypingRequest(body) {

  if(

    !body ||

    typeof body.chatId !== "string" ||

    !/^[a-zA-Z0-9_-]{1,128}$/.test(
      body.chatId
    ) ||

    typeof body.typing !== "boolean"

  ) {

    throw new Error("INVALID_TYPING_REQUEST");

  }

  const allowed = new Set([
    "chatId",
    "typing"
  ]);

  if(
    Object.keys(body).some(
      key=>!allowed.has(key)
    )
  ) {

    throw new Error("INVALID_TYPING_REQUEST");

  }

  return {

    chatId:body.chatId,

    typing:body.typing

  };

}
