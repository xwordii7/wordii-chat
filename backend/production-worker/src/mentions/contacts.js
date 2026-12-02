export function createContactVerifier({
  getApprovedRelationship
}) {
  return async function verifyApprovedContact(
    senderUid,
    recipientUid,
    database
  ) {
    if (!senderUid || !recipientUid) return false;
    if (senderUid === recipientUid) return false;

    if (typeof getApprovedRelationship !== "function") {
      return false;
    }

    const relationship = await getApprovedRelationship({
      senderUid,
      recipientUid,
      database
    });

    if (!relationship) return false;

    return relationship.approved === true &&
           relationship.revoked !== true;
  };
}
