export function createApprovedRelationship({

  request,
  authenticatedUid,
  sender,
  recipient,
  relationship

}) {

  if(
    !request ||
    request.status !== "PENDING" ||
    !Number.isSafeInteger(request.expiresAt) ||
    request.expiresAt <= Date.now() ||
    request.recipientUid !== authenticatedUid ||
    request.senderUid !== sender?.uid ||
    request.recipientUid !== recipient?.uid ||
    sender.uid === recipient.uid ||
    sender.eligible !== true ||
    recipient.eligible !== true ||
    sender.suspended !== false ||
    recipient.suspended !== false ||
    sender.ageGroup !== "adult" ||
    recipient.ageGroup !== "adult" ||
    relationship?.mutuallyApproved !== false ||
    relationship?.blockedBySender !== false ||
    relationship?.blockedByRecipient !== false
  ) {

    throw new Error("ACCESS_DENIED");

  }

  return {

    members:[
      sender.uid,
      recipient.uid
    ].sort(),

    status:"APPROVED",

    approvals:{
      [sender.uid]:true,
      [recipient.uid]:true
    },

    blocks:{
      [sender.uid]:false,
      [recipient.uid]:false
    },

    approvedAt:Date.now(),

    schemaVersion:2

  };

}
