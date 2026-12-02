export function encodeRequestRecord(record) {

  if(
    !record?.uid ||
    !record.messageId ||
    !record.chatId ||
    !/^[a-f0-9]{64}$/.test(
      record.fingerprint || ""
    ) ||
    record.status !== "COMMITTED"
  ) {
    throw new Error("INVALID_REQUEST_RECORD");
  }

  return {

    uid:{
      stringValue:record.uid
    },

    fingerprint:{
      stringValue:record.fingerprint
    },

    messageId:{
      stringValue:record.messageId
    },

    chatId:{
      stringValue:record.chatId
    },

    status:{
      stringValue:"COMMITTED"
    },

    schemaVersion:{
      integerValue:"2"
    }

  };

}
