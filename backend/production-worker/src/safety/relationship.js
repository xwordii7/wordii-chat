export function buildTrustedRelationship({
  senderUid,
  recipientUid,
  contact,
  senderBlock,
  recipientBlock
}) {

  if(
    !senderUid ||
    !recipientUid ||
    senderUid === recipientUid
  ) {
    throw new Error("INVALID_RELATIONSHIP");
  }

  if(
    typeof senderBlock !== "boolean" ||
    typeof recipientBlock !== "boolean"
  ) {
    throw new Error("BLOCK_STATUS_UNAVAILABLE");
  }

  const approved =

    contact?.status === "APPROVED" &&

    contact?.members?.length === 2 &&

    contact.members.includes(senderUid) &&

    contact.members.includes(recipientUid) &&

    contact.approvals?.[senderUid] === true &&

    contact.approvals?.[recipientUid] === true;

  return {

    blockedBySender:senderBlock,

    blockedByRecipient:recipientBlock,

    mutuallyApproved:
      approved &&
      !senderBlock &&
      !recipientBlock

  };

}
