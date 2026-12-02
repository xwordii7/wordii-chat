export function validateMigrationSnapshot(snapshot) {

  if(!snapshot?.profile) {
    throw new Error("PROFILE_REQUIRED");
  }

  if(
    snapshot.privateProfileExists ||
    snapshot.privateProfileMissing !== true
  ) {
    throw new Error("MIGRATION_NOT_ALLOWED");
  }

  const profile = snapshot.profile;

  for(const key of [
    "suspended",
    "disabled",
    "deleted"
  ]) {

    if(
      key in profile &&
      profile[key]?.booleanValue !== false
    ) {
      throw new Error("ACCOUNT_UNAVAILABLE");
    }

  }

  if(!profile.username?.stringValue) {
    throw new Error("USERNAME_REQUIRED");
  }

  return true;

}
