export function canPublishMedia(record,authenticatedUid) {

  return Boolean(

    record &&

    typeof authenticatedUid === "string" &&

    /^[a-zA-Z0-9_-]{1,128}$/.test(authenticatedUid) &&

    !/^__.*__$/.test(authenticatedUid) &&

    record.senderUid === authenticatedUid &&

    record.status === "VALIDATED" &&

    Number.isSafeInteger(record.expiresAt) &&

    record.expiresAt > Date.now() &&

    record.cleanupRequired === false &&

    record.signatureVerified === true &&

    record.contentVerified === true &&

    record.moderationStatus === "APPROVED" &&

    record.publicAccess === false &&

    record.storageVerified === true

  );

}
