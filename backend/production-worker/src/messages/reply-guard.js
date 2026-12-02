export async function validateReplyReference({
  transaction,
  chatId,
  replyTo
}) {

  if(replyTo === null) {
    return null;
  }

  const message = await transaction.readMessage(
    chatId,
    replyTo
  );

  if(
    !message ||
    message.id !== replyTo ||
    message.chatId !== chatId ||
    message.deleted !== false
  ) {
    throw new Error("REPLY_UNAVAILABLE");
  }

  return message.id;

}
