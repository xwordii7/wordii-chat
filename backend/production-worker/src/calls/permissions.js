export function canStartCall({
  verifiedUid,
  caller,
  recipient,
  relationship,
  type
}) {
  if (!["voice","video"].includes(type)) {
    return false;
  }

  if (!caller || !recipient ||
      !verifiedUid ||
      caller.uid!==verifiedUid ||
      caller.uid===recipient.uid) {
    return false;
  }

  const now = Date.now();

  for (const account of [caller,recipient]) {
    if (
      account.eligible !== true ||
      account.ageGroup !== "adult" ||
      account.adultVerified !== true ||
      account.disabled === true ||
      account.deleted === true ||
      !Number.isSafeInteger(account.validUntil) ||
      account.validUntil <= now
    ) return false;
  }

  if (caller.suspended!==false ||
      recipient.suspended!==false) {
    return false;
  }

  if (!Array.isArray(caller.blockedUsers) ||
      !Array.isArray(recipient.blockedUsers)) {
    return false;
  }

  if (
    caller.blockedUsers.includes(recipient.uid) ||
    recipient.blockedUsers.includes(caller.uid)
  ) {
    return false;
  }

  if (recipient.allowContactCalls!==true) {
    return false;
  }

  return Boolean(
    relationship?.blockedBySender===false &&
    relationship?.blockedByRecipient===false &&
    relationship?.approved===true &&
    relationship?.safetyApproved===true &&
    relationship?.revoked===false &&
    Array.isArray(relationship.members) &&
    relationship.members.length===2 &&
    relationship.members.includes(caller.uid) &&
    relationship.members.includes(recipient.uid)
  );
}
