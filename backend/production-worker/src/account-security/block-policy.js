export function isRelationshipBlocked(
  relationship,
  firstUid,
  secondUid
) {
  return (
    relationship?.blocks?.[firstUid] === true ||
    relationship?.blocks?.[secondUid] === true
  );
}

export function enforceBlockPolicy(
  relationship,
  firstUid,
  secondUid
) {
  if (isRelationshipBlocked(
    relationship,
    firstUid,
    secondUid
  )) {
    throw new Error("CONTACT_UNAVAILABLE");
  }

  return true;
}
