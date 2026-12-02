export function canMention({
  sender,
  recipient,
  approvedContact
}) {
  if (!sender?.uid || !recipient?.uid) return false;

  if (sender.uid === recipient.uid) return false;

  if (sender.suspended || recipient.suspended) return false;

  if (!Array.isArray(sender.blockedUsers)) return false;
  if (!Array.isArray(recipient.blockedUsers)) return false;

  if (sender.blockedUsers.includes(recipient.uid)) return false;
  if (recipient.blockedUsers.includes(sender.uid)) return false;

  if (recipient.mentionPrivacy !== "contacts") return false;

  if (approvedContact !== true) return false;

  return true;
}
