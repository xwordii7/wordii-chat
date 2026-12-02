export function buildSearchProfile({

  profile,

  safety,

  relationship,

  authenticatedUid,

  targetUid

}) {

  if(

    !profile ||

    !safety ||

    !relationship ||

    targetUid === authenticatedUid ||

    safety.eligible !== true ||

    safety.suspended !== false ||

    relationship.blockedBySender !== false ||

    relationship.blockedByRecipient !== false

  ) return null;

  if(

    safety.ageGroup !== "adult" ||

    profile.isPublic !== true ||
    safety.uid !== targetUid ||
    safety.privacy?.allowContactDiscovery !== true ||
    safety.privacy?.isPublic !== true

  ) return null;

  return {

    uid:targetUid,

    username:String(profile.username || "")
      .slice(0,40),

    displayName:String(profile.displayName || "Wordii User")
      .slice(0,60),

    contactStatus:
      relationship.mutuallyApproved === true
        ? "CONNECTED"
        : "NOT_CONNECTED"

  };

}
