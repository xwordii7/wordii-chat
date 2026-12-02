import {
  isActivePending
} from "./pending-policy.js";

export function buildContactNotification({
  request,
  recipient,
  relationship,
  preferences
}) {

  if(
    !isActivePending(request) ||
    request.recipientUid !== recipient?.uid ||
    recipient.eligible !== true ||
    recipient.adultVerified !== true ||
    recipient.disabled === true ||
    recipient.deleted === true ||
    recipient.suspended !== false ||
    recipient.ageGroup !== "adult" ||
    !Number.isSafeInteger(recipient.validUntil) ||
    recipient.validUntil <= Date.now() ||
    recipient.privacy?.allowContactRequests !== true ||
    relationship?.blockedBySender !== false ||
    relationship?.blockedByRecipient !== false ||
    relationship?.mutuallyApproved !== false ||
    preferences?.contactRequests !== true
  ) {
    return null;
  }

  return {
    title:"Wordii Chat",
    body:"You have a new contact request.",
    data:{
      type:"CONTACT_REQUEST",
      destination:"CONTACT_REQUESTS"
    }
  };
}
