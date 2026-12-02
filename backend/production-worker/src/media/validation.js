import { MEDIA_CONFIG } from "./config.js";

export function validateMediaRequest(body) {

  if(!body ||
     typeof body !== "object" ||
     Array.isArray(body)) {

    throw new Error("INVALID_REQUEST");

  }

  const {chatId,type,mimeType,size} = body;

  if(
    typeof chatId !== "string" ||
    !/^dm_[a-f0-9]{64}$/.test(chatId)
  ) {

    throw new Error("INVALID_CHAT");

  }

  if(!["image","video","audio"].includes(type)) {

    throw new Error("INVALID_MEDIA_TYPE");

  }

  if(!MEDIA_CONFIG.allowedTypes[type].includes(mimeType)) {

    throw new Error("UNSUPPORTED_FILE");

  }

  const limit = {

    image:MEDIA_CONFIG.imageMaxBytes,

    video:MEDIA_CONFIG.videoMaxBytes,

    audio:MEDIA_CONFIG.audioMaxBytes

  }[type];

  if(
    !Number.isSafeInteger(size) ||
    size < 1 ||
    size > limit
  ) {

    throw new Error("INVALID_FILE_SIZE");

  }

  return {

    chatId,

    type,

    mimeType,

    size

  };

}
