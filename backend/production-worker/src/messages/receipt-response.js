export function buildPublicReceipt({

  message,

  receipt,

  authenticatedUid,

  sender,

  recipient

}) {

  if(
    !message ||
    message.senderUid !== authenticatedUid ||
    sender?.uid !== authenticatedUid ||
    !recipient?.uid
  ) {
    return null;
  }

  const fallback = {

    messageId:message.id,

    status:"sent"

  };

  if(
    !receipt ||
    receipt.messageId !== message.id ||
    receipt.chatId !== message.chatId ||
    receipt.recipientUid !== recipient.uid
  ) {
    return fallback;
  }

  if(!["delivered","seen"].includes(receipt.status)) {
    return fallback;
  }

  const allowSeen =

    sender.privacy?.readReceipts === true &&

    recipient.privacy?.readReceipts === true;

  return {

    messageId:message.id,

    status:

      receipt.status === "seen" && allowSeen

        ? "seen"

        : "delivered"

  };

}
