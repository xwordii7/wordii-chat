import { CONTACT_CONFIG } from "./config.js";
import { buildContactRequestResponse } from "./request-response.js";

export async function loadContactInbox({
  database,
  authenticatedUid
}) {

  if(!CONTACT_CONFIG.enabled) {
    throw new Error("CONTACTS_DISABLED");
  }

  if(
    typeof authenticatedUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(authenticatedUid) ||
    /^__.*__$/.test(authenticatedUid)
  ) {
    throw new Error("UNAUTHORIZED");
  }

  return database.runReadTransaction(async tx=>{

    const account = await tx.readSafetyContext(
      authenticatedUid
    );

    if(
      account?.uid !== authenticatedUid ||
      account.eligible !== true ||
          account.adultVerified !== true ||
          !Number.isSafeInteger(account.validUntil) ||
          account.validUntil <= Date.now() ||
      account.suspended !== false ||
      account.ageGroup !== "adult"
    ) {
      throw new Error("ACCESS_DENIED");
    }

    const incoming = await tx.readContactRequests(
      authenticatedUid,"incoming",20
    );

    const outgoing = await tx.readContactRequests(
      authenticatedUid,"outgoing",20
    );

    const result = buildContactRequestResponse(
      [...incoming,...outgoing],
      authenticatedUid
    );

    async function filter(items) {

      const allowed = [];

      for(const item of items) {

        const target = await tx.readSafetyContext(
          item.targetUid
        );

        if(
          target?.uid !== item.targetUid ||
          target.eligible !== true ||
          target.adultVerified !== true ||
          !Number.isSafeInteger(target.validUntil) ||
          target.validUntil <= Date.now() ||
          target.suspended !== false ||
          target.ageGroup !== "adult"
        ) continue;

        const relationship = await tx.readRelationship(
          authenticatedUid,item.targetUid
        );

        if(
          relationship?.blockedBySender !== false ||
          relationship?.blockedByRecipient !== false ||
          relationship?.mutuallyApproved !== false
        ) continue;

        allowed.push(item);
      }

      return allowed;
    }

    return {
      success:true,
      incoming:await filter(result.incoming),
      outgoing:await filter(result.outgoing),
      hasMore:
        incoming.length > 20 ||
        outgoing.length > 20
    };
  });
}
