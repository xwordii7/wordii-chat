import { MEDIA_CONFIG } from "./config.js";
import { mediaRecordPath } from "./database-paths.js";
import { reserveMediaRecord } from "./reservation.js";
import { authorizeMediaUpload } from "./access.js";

export function createMediaDatabase(adapter) {

  if(
    !MEDIA_CONFIG.enabled ||
    !MEDIA_CONFIG.allowProductionWrites
  ) {

    throw new Error("MEDIA_DISABLED");

  }

  if(typeof adapter?.runTransaction !== "function") {

    throw new Error("DATABASE_UNAVAILABLE");

  }

  function verifyLease(record,data) {

    if(
      !record ||
      record.senderUid !== data.authenticatedUid ||
      record.chatId !== data.chatId ||
      record.id !== data.mediaId ||
      record.leaseId !== data.leaseId ||
      record.status !== "PENDING_UPLOAD"
    ) {

      throw new Error("INVALID_UPLOAD_LEASE");

    }

  }

  return {

    async reserveUpload(data) {

      return adapter.runTransaction(async tx=>{

        const path = mediaRecordPath(
          data.chatId,data.mediaId
        );

        await authorizeMediaUpload({

          transaction:tx,

          authenticatedUid:data.authenticatedUid,

          chatId:data.chatId

        });

        const record = await tx.readMedia(path);

        const lease = reserveMediaRecord({

          record,

          ...data

        });

        await tx.updateMedia(path,lease);

        return {

          record,

          leaseId:lease.leaseId

        };

      });

    },

    async completeUpload(data) {

      return adapter.runTransaction(async tx=>{

        const path = mediaRecordPath(
          data.chatId,data.mediaId
        );

        const record = await tx.readMedia(path);

        verifyLease(record,data);

        if(
          !Number.isSafeInteger(record.leaseExpiresAt) ||
          !Number.isSafeInteger(record.expiresAt) ||
          record.leaseExpiresAt <= Date.now() ||
          record.expiresAt <= Date.now()
        ) {

          throw new Error("UPLOAD_EXPIRED");

        }

        await authorizeMediaUpload({

          transaction:tx,

          authenticatedUid:data.authenticatedUid,

          chatId:data.chatId

        });

        if(data.storageVerified !== true ||
           data.signatureVerified !== true) {

          throw new Error("VERIFICATION_FAILED");

        }

        await tx.updateMedia(path,{

          status:"UPLOADED",

          signatureVerified:true,

          storageVerified:true,

          contentVerified:false,

          moderationStatus:"PENDING",

          uploadedAt:Date.now(),

          leaseId:null,

          leaseExpiresAt:null

        });

        return true;

      });

    },

    async failUpload(data) {

      return adapter.runTransaction(async tx=>{

        const path = mediaRecordPath(
          data.chatId,data.mediaId
        );

        const record = await tx.readMedia(path);

        verifyLease(record,data);

        await tx.updateMedia(path,{

          status:"REJECTED",

          cleanupRequired:true,

          leaseId:null,

          leaseExpiresAt:null

        });

        return true;

      });

    }

  };

}
