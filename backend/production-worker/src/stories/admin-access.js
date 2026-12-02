export async function requireStoryModerator({
  verifiedUid,
  readUser,
  readModeratorPermission
}) {
  if (typeof verifiedUid !== "string" ||
      !verifiedUid) {
    throw new Error("Authentication required");
  }

  const [user,permission] = await Promise.all([
    readUser(verifiedUid),
    readModeratorPermission(verifiedUid)
  ]);

  if (!user ||
      user.uid !== verifiedUid ||
      user.suspended !== false ||
      user.disabled === true ||
      user.deleted === true ||
      !permission ||
      permission.uid !== verifiedUid ||
      permission.enabled !== true ||
      permission.canModerateStories !== true) {
    throw new Error("Permission denied");
  }

  return Object.freeze({
    uid:verifiedUid,
    suspended:false,
    canModerateStories:true
  });
}
