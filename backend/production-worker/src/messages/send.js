import {
  CHAT_ACTIVITY
} from "./chat-activity-config.js";

import {
  prepareMessageActivity
} from "./chat-activity-service.js";

import { MESSAGE_CONFIG } from "./config.js";
import { MESSAGE_TRANSACTION } from "./transaction-policy.js";
import { validateTextMessage } from "./validation.js";
import { getDirectChatRecipient } from "./membership.js";
import { validateReplyReference } from "./reply-guard.js";
import { createMessageDocument } from "./model.js";
import { canCommunicate } from "../safety/contact-guard.js";

import {
  createRequestKey
} from "./request-id.js";

import {
  createMessageFingerprint
} from "./fingerprint.js";

import {
  checkExistingRequest,
  createRequestRecord
} from "./idempotency.js";

import {
  calculateMessageRateLimit
} from "./rate-limit.js";

export async function sendTextMessage({
  database,
  authenticatedUid,
  body
}) {

  if(
    !MESSAGE_CONFIG.enabled ||
    !MESSAGE_TRANSACTION.enabled
  ) {
    throw new Error("MESSAGING_DISABLED");
  }

  if(!authenticatedUid) {
    throw new Error("UNAUTHORIZED");
  }

  const validated = validateTextMessage(body);

  const requestKey = await createRequestKey(
    authenticatedUid,
    body.requestId
  );

  const fingerprint =
    await createMessageFingerprint(validated);

  return database.runTransaction(async tx=>{

    const chat = await tx.readChat(
      validated.chatId
    );

    if(chat?.id !== validated.chatId) {
      throw new Error("INVALID_CHAT");
    }

    const recipientUid = getDirectChatRecipient(
      chat,
      authenticatedUid
    );

    const sender = await tx.readSafetyContext(
      authenticatedUid
    );

    const recipient = await tx.readSafetyContext(
      recipientUid
    );

    const relationship = await tx.readRelationship(
      authenticatedUid,
      recipientUid
    );

    if(
      sender?.uid !== authenticatedUid ||
      recipient?.uid !== recipientUid ||
      !canCommunicate({
        sender,
        recipient,
        relationship,
        action:"message"
      })
    ) {
      throw new Error("MESSAGE_NOT_ALLOWED");
    }

    const existing = await tx.readRequest(
      requestKey
    );

    const duplicate = checkExistingRequest({

      record:existing,

      uid:authenticatedUid,

      fingerprint

    });

    if(duplicate) {
      return duplicate;
    }

    validated.replyTo =
      await validateReplyReference({

        transaction:tx,

        chatId:validated.chatId,

        replyTo:validated.replyTo

      });

    const history = await tx.readRateLimit(
      authenticatedUid
    );

    const quota =
      calculateMessageRateLimit(history);

    if(!quota.allowed) {
      throw new Error("RATE_LIMITED");
    }

    const message = createMessageDocument({

      authenticatedUid,

      validatedMessage:validated

    });

    const requestRecord = createRequestRecord({

      uid:authenticatedUid,

      fingerprint,

      message

    });

    if(CHAT_ACTIVITY.enabled) {

      const activity = await prepareMessageActivity({

        transaction:tx,

        chat,

        message,

        recipientUid

      });

      tx.prepareActivity(activity);

    }

    await tx.createMessage(

      message.chatId,

      message.id,

      message

    );

    await tx.createRequest(

      requestKey,

      requestRecord

    );

    await tx.updateRateLimit(

      authenticatedUid,

      quota.history

    );

    return {

      success:true,

      duplicate:false,

      chatId:message.chatId,

      messageId:message.id

    };

  });

}
