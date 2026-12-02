export function encodeMessage(message) {

  if(
    !message?.id ||
    !message.chatId ||
    !message.senderUid ||
    message.type !== "text" ||
    typeof message.text !== "string"
  ) {
    throw new Error("INVALID_MESSAGE");
  }

  return {

    id:{
      stringValue:message.id
    },

    chatId:{
      stringValue:message.chatId
    },

    senderUid:{
      stringValue:message.senderUid
    },

    type:{
      stringValue:message.type
    },

    text:{
      stringValue:message.text
    },

    replyTo:message.replyTo === null
      ? {nullValue:null}
      : {stringValue:message.replyTo},

    editedAt:{
      nullValue:null
    },

    edited:{
      booleanValue:false
    },

    deleted:{
      booleanValue:false
    },

    schemaVersion:{
      integerValue:"2"
    }

  };

}
