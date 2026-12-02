import {
  MESSAGE_TYPING
} from "./typing-config.js";

export function createTypingState({

  chatId,

  authenticatedUid,

  typing

}) {

  const now = Date.now();

  return {

    chatId,

    uid:authenticatedUid,

    typing:typing === true,

    updatedAt:now,

    expiresAt:

      typing === true

        ? now + MESSAGE_TYPING.expiryMs

        : now,

    schemaVersion:2

  };

}

export function isTypingActive({

  record,

  chatId,

  expectedUid,

  now = Date.now()

}) {

  return Boolean(

    record &&

    record.chatId === chatId &&

    record.uid === expectedUid &&

    record.typing === true &&

    Number.isFinite(record.expiresAt) &&

    record.expiresAt > now &&

    record.expiresAt <=
      now + MESSAGE_TYPING.expiryMs

  );

}
