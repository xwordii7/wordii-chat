import {
  receiptPath
} from "./receipt-path.js";

export function buildReceiptWrite({

  projectId,

  chatId,

  messageId,

  recipientUid,

  transition,

  existing

}) {

  if(
    !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(
      projectId || ""
    ) ||
    !recipientUid ||
    transition?.changed !== true ||
    !["delivered","seen"].includes(
      transition.status
    )
  ) {
    throw new Error("INVALID_RECEIPT_WRITE");
  }

  const fields = {

    chatId:{
      stringValue:chatId
    },

    messageId:{
      stringValue:messageId
    },

    recipientUid:{
      stringValue:recipientUid
    },

    status:{
      stringValue:transition.status
    },

    schemaVersion:{
      integerValue:"2"
    }

  };

  const transforms = [];

  if(transition.setDeliveredAt) {

    transforms.push({

      fieldPath:"deliveredAt",

      setToServerValue:"REQUEST_TIME"

    });

  }

  if(transition.setSeenAt) {

    transforms.push({

      fieldPath:"seenAt",

      setToServerValue:"REQUEST_TIME"

    });

  }

  return {

    update:{

      name:
        `projects/${projectId}/databases/(default)/documents/${receiptPath(chatId,messageId)}`,

      fields

    },

    updateMask:{
      fieldPaths:Object.keys(fields)
    },

    currentDocument:{
      exists:Boolean(existing)
    },

    updateTransforms:transforms

  };

}
