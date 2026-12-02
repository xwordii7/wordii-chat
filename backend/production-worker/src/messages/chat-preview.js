import {
  CHAT_DISPLAY
} from "./chat-display-config.js";

export function buildChatPreview({

  message,

  ownerUid,

  chatId

}) {

  if(!message || message.chatId !== chatId) {

    return {

      text:"Start a conversation",

      outgoing:false,

      createdAt:null

    };

  }

  let text = "";

  if(message.deleted === true) {

    text = "Message deleted";

  } else {

    switch(message.type) {

      case "text":

        text = String(message.text ?? "")
          .replace(/\s+/g," ")
          .trim()
          .slice(0,CHAT_DISPLAY.maxPreviewLength);

        break;

      case "image":
        text = "📷 Photo";
        break;

      case "video":
        text = "🎥 Video";
        break;

      case "audio":
        text = "🎤 Voice message";
        break;

      default:
        text = "New message";

    }

  }

  const createdAt =
    typeof message.createdAt === "number"
      ? message.createdAt
      : Date.parse(message.createdAt);

  return {

    text,

    outgoing:message.senderUid === ownerUid,

    createdAt:Number.isFinite(createdAt)
      ? createdAt
      : null

  };

}
