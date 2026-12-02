export function canViewStory({
  story,
  owner,
  viewer,
  relationship,
  closeFriends=[],
  now=Date.now()
}) {
  if (!story || !owner || !viewer) return false;

  const validUid = uid =>
    typeof uid === "string" &&
    /^[A-Za-z0-9_-]{1,128}$/.test(uid) &&
    !/^__.*__$/.test(uid);

  if (!validUid(owner.uid) ||
      !validUid(viewer.uid)) return false;

  if (owner.disabled === true ||
      viewer.disabled === true ||
      owner.deleted === true ||
      viewer.deleted === true) return false;

  if (!["private","contacts","close_friends"]
      .includes(story.audience)) return false;

  if (story.ownerUid !== owner.uid) return false;

  if (owner.suspended !== false ||
      viewer.suspended !== false) {
    return false;
  }

  if (story.state !== "published") return false;

  if (story.moderationStatus !== "approved") {
    return false;
  }

  if (!Number.isSafeInteger(now) ||
      !Number.isSafeInteger(story.createdAt) ||
      story.createdAt <= 0 ||
      !Number.isSafeInteger(story.expiresAt) ||
      story.createdAt>now ||
      story.expiresAt<=now ||
      story.expiresAt-story.createdAt>
        24*60*60*1000) {
    return false;
  }

  if (owner.uid===viewer.uid) return true;

  if (!Array.isArray(owner.blockedUsers) ||
      !Array.isArray(viewer.blockedUsers)) {
    return false;
  }

  if (owner.blockedUsers.includes(viewer.uid) ||
      viewer.blockedUsers.includes(owner.uid)) {
    return false;
  }

  if (story.audience==="private") return false;

  if (!relationship ||
      relationship.approved!==true ||
      relationship.revoked!==false ||
      !Array.isArray(relationship.members) ||
      relationship.members.length!==2 ||
      !relationship.members.includes(owner.uid) ||
      !relationship.members.includes(viewer.uid)) {
    return false;
  }

  // Shared stories remain unavailable until
  // age-appropriate interaction rules are verified.
  if (relationship.safetyApproved!==true ||
      relationship.blocked === true ||
      relationship.blockedBy === true) {
    return false;
  }

  if (story.audience==="contacts") {
    return true;
  }

  if (story.audience==="close_friends") {
    return Array.isArray(closeFriends) &&
      closeFriends.includes(viewer.uid);
  }

  return false;
}
