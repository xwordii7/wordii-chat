import { MEDIA_CONFIG } from "./config.js";

import {
  prepareMediaUpload
} from "./upload-policy.js";

import {
  createMediaRecord
} from "./record.js";

import {
  mediaRecordPath
} from "./database-paths.js";

export async function initializeMediaUpload({

  adapter,

  authenticatedUid,

  body

}) {

  if(
    !MEDIA_CONFIG.enabled ||
    !MEDIA_CONFIG.allowProductionWrites
  ) {

    throw new Error("MEDIA_DISABLED");

  }

  if(!authenticatedUid) {

    throw new Error("UNAUTHORIZED");

  }

  return adapter.runTransaction(async tx=>{

    const upload = await prepareMediaUpload({

      transaction:tx,

      authenticatedUid,

      body

    });

    const record = createMediaRecord(upload);

    const path = mediaRecordPath(

      record.chatId,

      record.id

    );

    await tx.createMedia(path,record);

    return {

      success:true,

      mediaId:record.id,

      chatId:record.chatId,

      expiresAt:record.expiresAt,

      status:"PENDING_UPLOAD"

    };

  });

}
