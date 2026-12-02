export function getPairId(first, second) {
  if (typeof first !== "string" ||
      typeof second !== "string" ||
      !first || !second ||
      first === second ||
      first.includes("/") ||
      second.includes("/")) {
    return null;
  }

  return [first, second].sort().join("_");
}

export async function getApprovedRelationship({
  senderUid,
  recipientUid,
  database
}) {
  const pairId = getPairId(senderUid, recipientUid);

  if (!pairId) return null;

  if (typeof database.readApprovedContact !== "function") {
    return null;
  }

  const contact = await database.readApprovedContact(pairId);

  if (!contact) return null;

  const members = contact.members;

  if (!Array.isArray(members) ||
      members.length !== 2 ||
      !members.includes(senderUid) ||
      !members.includes(recipientUid)) {
    return null;
  }

  return {
    approved:contact.approved === true,
    revoked:contact.revoked === true
  };
}
