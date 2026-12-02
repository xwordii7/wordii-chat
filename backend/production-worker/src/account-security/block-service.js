import { prepareBlockUpdate } from "./block.js";

export async function updateAccountBlock({
  database,
  authenticatedUid,
  targetUid,
  blocked
}) {
  if (!authenticatedUid) {
    throw new Error("AUTH_REQUIRED");
  }

  prepareBlockUpdate({
    authenticatedUid,
    targetUid,
    relationship: null,
    blocked
  });

  return database.runTransaction(async tx => {
    const relationship = await tx.readRelationship(
      authenticatedUid,
      targetUid
    );

    const pending = await tx.readContactRequest(
      authenticatedUid,targetUid
    );

    if(pending && !(
      (pending.senderUid === authenticatedUid &&
       pending.recipientUid === targetUid) ||
      (pending.recipientUid === authenticatedUid &&
       pending.senderUid === targetUid)
    )) {
      throw new Error("INVALID_CONTACT_REQUEST");
    }

    const next = prepareBlockUpdate({
      authenticatedUid,
      targetUid,
      relationship,
      blocked
    });

    await tx.writeRelationship(
      authenticatedUid,
      targetUid,
      next
    );

    await tx.writeBlockedAccount(
      authenticatedUid,
      targetUid,
      blocked
    );

    if(pending?.status === "PENDING") {
      await tx.invalidateContactRequest(
        authenticatedUid,targetUid
      );
    }

    return {
      success: true,
      targetUid,
      blocked
    };
  });
}

export async function listBlockedAccounts({
  database,
  authenticatedUid
}) {
  if (!authenticatedUid) {
    throw new Error("AUTH_REQUIRED");
  }

  const records = await database.readBlockedAccounts(
    authenticatedUid
  );

  return {
    success: true,
    accounts: records
      .filter(record => record.blocked === true)
      .map(record => ({
        uid: record.targetUid,
        blocked: true
      }))
  };
}
