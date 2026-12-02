import {
  messagePath
} from "./paths.js";

import {
  MESSAGE_EDIT
} from "./edit-config.js";

export function buildMessageEditWrite({

  projectId,

  chatId,

  messageId,

  text

}) {

  if(

    projectId !== "wordii-chat-v2" ||

    typeof text !== "string" ||

    !text.trim() ||

    text.length > MESSAGE_EDIT.maxTextLength

  ) {

    throw new Error("INVALID_EDIT_WRITE");

  }

  return {

    update:{

      name:
        `projects/${projectId}/databases/(default)/documents/${messagePath(chatId,messageId)}`,

      fields:{

        text:{
          stringValue:text
        },

        edited:{
          booleanValue:true
        }

      }

    },

    updateMask:{

      fieldPaths:[
        "text",
        "edited"
      ]

    },

    currentDocument:{
      exists:true
    },

    updateTransforms:[

      {

        fieldPath:"editedAt",

        setToServerValue:"REQUEST_TIME"

      }

    ]

  };

}
