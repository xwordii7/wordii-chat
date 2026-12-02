import {
  buildMessageCreateWrite
} from "./writes.js";

import {
  buildRequestWrite,
  buildRateLimitWrite
} from "./request-writes.js";

export function createMessageWriteBuffer(projectId) {

  const writes = new Map();

  let closed = false;

  function add(type,write) {

    if(closed || writes.has(type)) {
      throw new Error("WRITE_NOT_ALLOWED");
    }

    writes.set(type,write);

  }

  return {

    createMessage(chatId,messageId,message) {

      if(
        message.chatId !== chatId ||
        message.id !== messageId
      ) {
        throw new Error("MESSAGE_MISMATCH");
      }

      add(
        "message",
        buildMessageCreateWrite(projectId,message)
      );

    },

    createRequest(key,record) {

      add(
        "request",
        buildRequestWrite(projectId,key,record)
      );

    },

    async updateRateLimit(uid,history) {

      const write = await buildRateLimitWrite(
        projectId,uid,history
      );

      add("rateLimit",write);

    },

    finish() {

      if(closed) {
        throw new Error("BUFFER_CLOSED");
      }

      closed = true;

      if(writes.size === 0) {
        return [];
      }

      if(writes.size !== 3) {
        throw new Error("INCOMPLETE_TRANSACTION");
      }

      return [
        writes.get("message"),
        writes.get("request"),
        writes.get("rateLimit")
      ];

    },

    discard() {

      closed = true;
      writes.clear();

    }

  };

}
