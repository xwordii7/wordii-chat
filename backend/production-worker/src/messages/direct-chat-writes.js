import { chatPath } from "./paths.js";

export function buildDirectChatWrite({
  projectId,
  chat
}) {

  if(
    projectId !== "wordii-chat-v2" ||
    chat.type !== "direct" ||
    chat.members?.length !== 2 ||
    new Set(chat.members).size !== 2 ||
    !chat.members.every(uid =>
      typeof uid === "string" &&
      /^[a-zA-Z0-9_-]{1,128}$/.test(uid)
    )
  ) {
    throw new Error("INVALID_CHAT_WRITE");
  }

  return {

    update:{

      name:`projects/${projectId}/databases/(default)/documents/${chatPath(chat.id)}`,

      fields:{

        id:{stringValue:chat.id},

        type:{stringValue:"direct"},

        members:{
          arrayValue:{
            values:chat.members.map(uid=>({
              stringValue:uid
            }))
          }
        },

        active:{booleanValue:true},

        schemaVersion:{integerValue:"2"}

      }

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
