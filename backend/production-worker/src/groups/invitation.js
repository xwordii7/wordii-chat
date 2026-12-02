import { GROUP_CONFIG } from "./config.js";
import { getGroupPermissions } from "./permissions.js";

export function createGroupInvitation({

  group,
  sender,
  recipient,
  relationship

}) {

  if(
    !getGroupPermissions(group,sender?.uid).canInvite ||

    sender.eligible !== true ||

    recipient?.eligible !== true ||

    sender.suspended !== false ||

    recipient.suspended !== false ||

    sender.ageGroup !== "adult" ||

    recipient.ageGroup !== "adult" ||

    relationship?.mutuallyApproved !== true ||

    relationship.blockedBySender !== false ||

    relationship.blockedByRecipient !== false ||

    group.members.includes(recipient.uid) ||

    group.members.length >= GROUP_CONFIG.maxMembers
  ) {

    throw new Error("INVITATION_NOT_ALLOWED");

  }

  return {

    id:crypto.randomUUID(),

    groupId:group.id,

    senderUid:sender.uid,

    recipientUid:recipient.uid,

    status:"PENDING",

    createdAt:Date.now(),

    expiresAt:Date.now()+86400000,

    schemaVersion:2

  };

}
