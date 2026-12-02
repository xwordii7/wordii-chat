import { MEDIA_CONFIG } from "./config.js";
import { readMediaUpload } from "./read-upload.js";

export async function receiveMediaUpload({

  request,

  authenticatedUid,

  database,

  storage

}) {

  if(!MEDIA_CONFIG.enabled ||
     !MEDIA_CONFIG.allowProductionWrites) {

    throw new Error("MEDIA_DISABLED");

  }

  if(!authenticatedUid) {

    throw new Error("UNAUTHORIZED");

  }

  const chatId = request.headers.get("X-Chat-Id");

  const mediaId = request.headers.get("X-Media-Id");

  if(!/^dm_[a-f0-9]{64}$/.test(chatId || "") ||
     !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(mediaId || "")) {

    throw new Error("INVALID_REQUEST");

  }

  const reservation = await database.reserveUpload({

    chatId,

    mediaId,

    authenticatedUid

  });

  const {record,leaseId} = reservation;

  if(!record ||
     !leaseId ||
     record.senderUid !== authenticatedUid ||
     record.chatId !== chatId ||
     record.id !== mediaId) {

    throw new Error("ACCESS_DENIED");

  }

  try {

    const bytes = await readMediaUpload(
      request,record
    );

    const saved = await storage.save(
      record,bytes
    );

    await database.completeUpload({

      chatId,

      mediaId,

      authenticatedUid,

      leaseId,

      status:"UPLOADED",

      signatureVerified:true,

      storageVerified:saved.storageVerified,

      contentVerified:false,

      moderationStatus:"PENDING"

    });

    return {

      success:true,

      chatId,

      mediaId,

      status:"UPLOADED",

      published:false

    };

  } catch(error) {

    await database.failUpload({

      chatId,

      mediaId,

      authenticatedUid,

      leaseId

    }).catch(()=>{});

    throw error;

  }

}
