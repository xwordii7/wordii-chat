import {
  chatPath
} from "./paths.js";

export function buildChatActivityWrite({

  projectId,

  activity

}) {

  return {

    update:{

      name:`projects/${projectId}/databases/(default)/documents/${chatPath(activity.chatId)}`,

      fields:{

        lastMessageId:{
          stringValue:activity.lastMessageId
        },

        lastSenderUid:{
          stringValue:activity.lastSenderUid
        },

        lastMessageType:{
          stringValue:activity.lastMessageType
        },

        lastMessageText:{
          stringValue:activity.lastMessageText
        }

      }

    },

    updateMask:{

      fieldPaths:[

        "lastMessageId",

        "lastSenderUid",

        "lastMessageType",

        "lastMessageText"

      ]

    },

    currentDocument:{

      exists:true

    },

    updateTransforms:[

      {

        fieldPath:"lastActivityAt",

        setToServerValue:"REQUEST_TIME"

      }

    ]

  };

}
