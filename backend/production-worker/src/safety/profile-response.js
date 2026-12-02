export function buildSafeProfile(profile) {

  if(!profile) {
    throw new Error("PROFILE_UNAVAILABLE");
  }

  return {

    username:
      String(profile.username || "").slice(0,40),

    displayName:
      String(profile.displayName || "").slice(0,80),

    bio:
      String(profile.bio || "").slice(0,300)

  };

}
