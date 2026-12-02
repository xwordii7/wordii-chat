import { normalizeUsername } from "./username.js";
import { canMention } from "./permissions.js";

export async function findMentionAccount({
  senderUid,
  username,
  readUser,
  readUsername,
  isApprovedContact
}) {
  if (!senderUid) return [];

  const key = normalizeUsername(username);
  if (!key) return [];

  const reservation = await readUsername(key);
  const targetUid = reservation?.uid;

  if (!targetUid || targetUid === senderUid) return [];

  const [sender, recipient, approvedContact] =
    await Promise.all([
      readUser(senderUid),
      readUser(targetUid),
      isApprovedContact(senderUid, targetUid)
    ]);

  if (!sender || !recipient) return [];

  if (!canMention({
    sender:{...sender, uid:senderUid},
    recipient:{...recipient, uid:targetUid},
    approvedContact
  })) return [];

  return [{
    uid:targetUid,
    username:recipient.username,
    displayName:recipient.displayName || recipient.username,
    verified:recipient.verified === true,
    admin:recipient.admin === true,
    preAdmin:recipient.preAdmin === true,
    premium:recipient.premium === true,
    eligible:true
  }];
}
