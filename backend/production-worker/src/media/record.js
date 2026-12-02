export function createMediaRecord(upload) {

  return {

    id:upload.mediaId,

    chatId:upload.chatId,

    senderUid:upload.senderUid,

    recipientUid:upload.recipientUid,

    storagePath:upload.path,

    type:upload.type,

    mimeType:upload.mimeType,

    size:upload.size,

    status:"PENDING_UPLOAD",

    moderationStatus:"PENDING",

    signatureVerified:false,

    contentVerified:false,

    storageVerified:false,
    cleanupRequired:false,
    leaseId:null,
    leaseExpiresAt:null,

    publicAccess:false,

    createdAt:Date.now(),

    expiresAt:upload.expiresAt,

    schemaVersion:2

  };

}
