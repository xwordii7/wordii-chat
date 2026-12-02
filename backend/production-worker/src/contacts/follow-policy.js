export function canFollow({

  sender,
  recipient,
  profile,
  relationship

}) {

  return Boolean(

    sender?.uid &&
    recipient?.uid &&
    sender.uid !== recipient.uid &&

    sender.eligible === true &&
    recipient.eligible === true &&
    sender.adultVerified === true &&
    recipient.adultVerified === true &&
    Number.isSafeInteger(sender.validUntil) &&
    Number.isSafeInteger(recipient.validUntil) &&
    sender.validUntil > Date.now() &&
    recipient.validUntil > Date.now() &&
    sender.disabled !== true &&
    recipient.disabled !== true &&
    sender.deleted !== true &&
    recipient.deleted !== true &&

    sender.suspended === false &&
    recipient.suspended === false &&

    sender.ageGroup === "adult" &&
    recipient.ageGroup === "adult" &&

    relationship?.blockedBySender === false &&
    relationship?.blockedByRecipient === false &&

    profile?.isPublic === true &&

    recipient.privacy?.allowFollowRequests === true

  );

}
