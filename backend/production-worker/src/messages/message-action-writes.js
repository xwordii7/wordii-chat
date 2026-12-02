import {
  messagePath
} from "./paths.js";

export function buildMessageDeleteWrite({

  projectId,

  chatId,

  messageId,

  state

}) {

  const name =
    `projects/${projectId}/databases/(default)/documents/`+
    messagePath(chatId,messageId);

  return {

    update:{

      name,

      fields:{

        deleted:{booleanValue:true},

        text:{nullValue:null},

        replyTo:{nullValue:null},

        edited:{booleanValue:false},

        editedAt:{nullValue:null},

        deletedBy:{
          stringValue:state.deletedBy
        }

      }

    },

    updateMask:{

      fieldPaths:[

        "deleted",

        "text",

        "replyTo",

        "edited",

        "editedAt",

        "deletedBy"

      ]

    },

    updateTransforms:[{

      fieldPath:"deletedAt",

      setToServerValue:"REQUEST_TIME"

    }],

    currentDocument:{exists:true}

  };

}

export function buildReactionWrite({

  projectId,

  state

}) {

  if(

    typeof state.actorUid !== "string" ||

    !/^[a-zA-Z0-9_-]{1,128}$/.test(
      state.actorUid
    )

  ) {

    throw new Error("INVALID_REQUEST");

  }

  const name =
    `projects/${projectId}/databases/(default)/documents/`+
    messagePath(state.chatId,state.messageId)+
    `/reactions/${state.actorUid}`;

  if(state.remove) {

    return {delete:name};

  }

  return {

    update:{

      name,

      fields:{

        actorUid:{
          stringValue:state.actorUid
        },

        reaction:{
          stringValue:state.reaction
        },

        messageId:{
          stringValue:state.messageId
        },

        chatId:{
          stringValue:state.chatId
        }

      }

    },

    updateTransforms:[{

      fieldPath:"updatedAt",

      setToServerValue:"REQUEST_TIME"

    }]

  };

}
