import {
  createRelationshipId
} from "../messages/relationship-id.js";

export async function validateRequestIntegrity(
  record
) {

  const validUid = uid =>
    typeof uid === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&
    !/^__.*__$/.test(uid);

  if(
    !record ||
    !validUid(record.senderUid) ||
    !validUid(record.recipientUid) ||
    record.senderUid === record.recipientUid ||
    typeof record.generation !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
      .test(record.generation)
  ) {
    throw new Error("INVALID_CONTACT_REQUEST");
  }

  const expected = await createRelationshipId(
    record.senderUid,
    record.recipientUid
  );

  if(record.id !== expected) {
    throw new Error("CONTACT_PAIR_MISMATCH");
  }

  return true;
}
