const DAY = 24*60*60*1000;

export function createStoryRecord({
  verifiedUid,
  audience="private",
  mediaType,
  mediaId
}) {
  if (
    typeof verifiedUid !== "string" ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(verifiedUid) ||
    /^__.*__$/.test(verifiedUid)
  ) {
    throw new Error("Authentication required");
  }

  if (![
    "private",
    "contacts",
    "close_friends"
  ].includes(audience)) {
    throw new Error("Invalid audience");
  }

  if (!["image","video"].includes(mediaType)) {
    throw new Error("Invalid media type");
  }

  if (typeof mediaId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,150}$/.test(mediaId)) {
    throw new Error("Invalid media ID");
  }

  const now = Date.now();

  return {
    id:crypto.randomUUID(),
    ownerUid:verifiedUid,
    mediaId,
    mediaType,
    audience,
    createdAt:now,
    expiresAt:now+DAY,
    state:"pending",
    moderationStatus:"pending",
    views:0,
    likes:0,
    schemaVersion:1
  };
}
