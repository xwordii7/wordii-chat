import {
  messagePath
} from "./paths.js";

import {
  encodeMessage
} from "./encoder.js";

export function buildMessageCreateWrite(
  projectId,
  message
) {

  if(
    typeof projectId !== "string" ||
    !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)
  ) {
    throw new Error("INVALID_PROJECT");
  }

  const path = messagePath(
    message.chatId,
    message.id
  );

  return {

    update:{

      name:
        `projects/${projectId}/databases/(default)/documents/${path}`,

      fields:encodeMessage(message)

    },

    currentDocument:{

      exists:false

    },

    updateTransforms:[

      {

        fieldPath:"createdAt",

        setToServerValue:"REQUEST_TIME"

      }

    ]

  };

}
