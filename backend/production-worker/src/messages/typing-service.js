import {
  MESSAGE_TYPING
} from "./typing-config.js";

import {
  validateTypingRequest
} from "./typing-validation.js";

import {
  authorizeTyping
} from "./typing-access.js";

import {
  createTypingState,
  isTypingActive
} from "./typing-state.js";

export async function updateTyping({

  database,

  authenticatedUid,

  body

}) {

  if(!MESSAGE_TYPING.enabled) {
    throw new Error("MESSAGING_DISABLED");
  }

  if(!authenticatedUid) {
    throw new Error("UNAUTHORIZED");
  }

  const request = validateTypingRequest(body);

  return database.runTransaction(async tx=>{

    const access = await authorizeTyping({

      transaction:tx,

      authenticatedUid,

      chatId:request.chatId

    });

    const existing = await tx.readTyping(

      request.chatId,

      authenticatedUid

    );

    const typing =

      access.allowed === true &&
      request.typing === true;

    if(
      typing &&
      existing?.typing === true &&
      Date.now() - existing.updatedAt <
        MESSAGE_TYPING.minUpdateIntervalMs
    ) {

      return {
        success:true
      };

    }

    if(!typing && existing?.typing !== true) {

      return {
        success:true
      };

    }

    const record = createTypingState({

      chatId:request.chatId,

      authenticatedUid,

      typing

    });

    await tx.writeTyping(record);

    return {

      success:true

    };

  });

}

export async function readTyping({

  database,

  authenticatedUid,

  chatId

}) {

  if(!MESSAGE_TYPING.enabled) {
    throw new Error("MESSAGING_DISABLED");
  }

  if(!authenticatedUid) {
    throw new Error("UNAUTHORIZED");
  }

  validateTypingRequest({
    chatId,
    typing:false
  });

  return database.runTransaction(async tx=>{

    const access = await authorizeTyping({

      transaction:tx,

      authenticatedUid,

      chatId

    });

    if(!access.allowed) {

      return {

        success:true,

        chatId,

        typing:false

      };

    }

    const record = await tx.readTyping(

      chatId,

      access.recipientUid

    );

    return {

      success:true,

      chatId,

      typing:isTypingActive({

        record,

        chatId,

        expectedUid:access.recipientUid

      })

    };

  });

}
