import {
  typingPath
} from "./typing-path.js";

export function buildTypingWrite({

  projectId,

  record

}) {

  if(
    !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(
      projectId || ""
    ) ||
    !record ||
    typeof record.typing !== "boolean" ||
    !Number.isSafeInteger(record.updatedAt) ||
    !Number.isSafeInteger(record.expiresAt)
  ) {

    throw new Error("INVALID_TYPING_WRITE");

  }

  const name =
    `projects/${projectId}/databases/(default)/documents/${typingPath(record.chatId,record.uid)}`;

  return {

    update:{

      name,

      fields:{

        chatId:{
          stringValue:record.chatId
        },

        uid:{
          stringValue:record.uid
        },

        typing:{
          booleanValue:record.typing
        },

        updatedAt:{
          integerValue:String(record.updatedAt)
        },

        expiresAt:{
          integerValue:String(record.expiresAt)
        },

        cleanupAt:{
          timestampValue:
            new Date(record.expiresAt).toISOString()
        },

        schemaVersion:{
          integerValue:"2"
        }

      }

    }

  };

}
