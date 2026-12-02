export function canCommunicate({
  sender,
  recipient,
  relationship,
  action
}) {

  if (!["message","call"].includes(action)) {
    return false;
  }

  if (
    !sender?.uid ||
    !recipient?.uid ||
    sender.uid === recipient.uid
  ) {
    return false;
  }

  if (
    sender.eligible !== true ||
    recipient.eligible !== true ||
    sender.suspended !== false ||
    recipient.suspended !== false
  ) {
    return false;
  }

  if (
    !["teen","adult"].includes(sender.ageGroup) ||
    !["teen","adult"].includes(recipient.ageGroup)
  ) {
    return false;
  }

  if (
    relationship?.blockedBySender !== false ||
    relationship?.blockedByRecipient !== false
  ) {
    return false;
  }

  if (sender.ageGroup !== recipient.ageGroup) {
    return false;
  }

  return relationship.mutuallyApproved === true;
}
