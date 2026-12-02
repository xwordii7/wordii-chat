import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

export function prepareMessageDeletion({

  message,

  authenticatedUid,

  now=Date.now()

}) {

  if(
    !MESSAGE_ACTIONS.enabled ||
    !MESSAGE_ACTIONS.deleteForEveryone ||
    !MESSAGE_ACTIONS.allowProductionWrites
  ) {

    throw new Error("MESSAGING_DISABLED");

  }

  if(
    !message ||
    !authenticatedUid ||
    message.senderUid !== authenticatedUid
  ) {

    throw new Error("ACCESS_DENIED");

  }

  if(message.deleted === true) {

    return {

      changed:false

    };

  }

  const createdAt =
    typeof message.createdAt === "number"
      ? message.createdAt
      : Date.parse(message.createdAt);

  if(

    !Number.isFinite(createdAt) ||

    createdAt > now ||

    now-createdAt >
      MESSAGE_ACTIONS.deleteWindowMs

  ) {

    throw new Error("ACCESS_DENIED");

  }

  return {

    changed:true,

    deleted:true,

    text:null,

    replyTo:null,

    edited:false,

    editedAt:null,

    deletedBy:authenticatedUid

  };

}
