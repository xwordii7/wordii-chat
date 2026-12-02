export async function getStoryViewers({
  verifiedUid,
  storyId,
  repository,
  limit=50,
  cursor=null
}) {
  if (!verifiedUid) {
    throw new Error("Authentication required");
  }

  const story = await repository.readStory(storyId);

  if (!story ||
      story.id !== storyId ||
      story.ownerUid!==verifiedUid ||
      story.moderationStatus !== "approved" ||
      !Number.isSafeInteger(story.expiresAt) ||
      story.state!=="published" ||
      story.expiresAt<=Date.now()) {
    throw new Error("Permission denied");
  }

  const owner = await repository.readUser(
    verifiedUid
  );

  if (!owner ||
      owner.uid !== verifiedUid ||
      owner.disabled === true ||
      owner.deleted === true ||
      owner.suspended!==false) {
    throw new Error("Permission denied");
  }

  const pageSize = Number.isInteger(limit)
    ? Math.max(1,Math.min(100,limit))
    : 50;

  const page = await repository.listAuthorizedViewers({
    storyId,
    ownerUid:verifiedUid,
    limit:pageSize,
    cursor
  });

  return {
    viewers:page.items.map(item=>({
      uid:item.uid,
      displayName:item.displayName,
      username:item.username,
      viewedAt:item.viewedAt,
      liked:item.liked===true
    })),
    nextCursor:page.nextCursor || null
  };
}
