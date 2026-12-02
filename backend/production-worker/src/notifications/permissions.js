const SOCIAL_TYPES = new Set([
  "message",
  "story_like",
  "story_reply",
  "mention",
  "follow_request"
]);

const ADMIN_TYPES = new Set([
  "account_created",
  "appeal_received",
  "report_received"
]);

export function canDeliverNotification({
  event,
  recipient,
  actor,
  relationship,
  preferences,
  trustedEventAuthorized=false,
  adminPermissionVerified=false,
  chatMuted=false
}) {
  if (!event ||
      !recipient ||
      recipient.uid!==event.recipientUid ||
      recipient.suspended!==false ||
      recipient.eligible!==true ||
      recipient.ageGroup!=="adult" ||
      recipient.disabled===true ||
      recipient.deleted===true ||
      !Number.isSafeInteger(recipient.validUntil) ||
      recipient.validUntil<=Date.now() ||
      preferences?.enabled!==true ||
      trustedEventAuthorized!==true) {
    return false;
  }

  if (ADMIN_TYPES.has(event.type)) {
    return adminPermissionVerified===true;
  }

  if (SOCIAL_TYPES.has(event.type)) {
    if (!actor ||
        actor.uid!==event.actorUid ||
        actor.suspended!==false ||
        actor.eligible!==true ||
        actor.ageGroup!=="adult" ||
        actor.disabled===true ||
        actor.deleted===true ||
        !Number.isSafeInteger(actor.validUntil) ||
        actor.validUntil<=Date.now() ||
        actor.uid===recipient.uid) {
      return false;
    }

    if (!Array.isArray(actor.blockedUsers) ||
        !Array.isArray(recipient.blockedUsers)) {
      return false;
    }

    if (
      actor.blockedUsers.includes(recipient.uid) ||
      recipient.blockedUsers.includes(actor.uid)
    ) {
      return false;
    }

    if (!relationship ||
        relationship.safetyApproved!==true ||
        relationship.revoked!==false ||
        !Array.isArray(relationship.members) ||
        relationship.members.length!==2 ||
        !relationship.members.includes(actor.uid) ||
        !relationship.members.includes(recipient.uid)) {
      return false;
    }

    if (event.type!=="follow_request" &&
        relationship.approved!==true) {
      return false;
    }
  }

  if (event.type==="message" && chatMuted) {
    return false;
  }

  const keys = {
    message:"messages",
    story_like:"storyLikes",
    story_reply:"storyReplies",
    mention:"mentions",
    follow_request:"followRequests",
    announcement:"announcements"
  };

  const key = keys[event.type];

  return Boolean(
    key && preferences?.[key]===true
  );
}
