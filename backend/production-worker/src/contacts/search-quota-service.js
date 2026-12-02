import {
  calculateSearchQuota
} from "./search-rate-policy.js";

export async function reserveSearchQuota({
  database,
  authenticatedUid
}) {

  if(
    typeof authenticatedUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(authenticatedUid) ||
    /^__.*__$/.test(authenticatedUid)
  ) {
    throw new Error("UNAUTHORIZED");
  }

  return database.transaction(async tx=>{

    const account = await tx.readSafetyContext(
      authenticatedUid
    );

    if(
      account?.uid !== authenticatedUid ||
      account.eligible !== true ||
      account.suspended !== false ||
      account.ageGroup !== "adult"
    ) {
      throw new Error("ACCESS_DENIED");
    }

    const record = await tx.readSearchQuota(
      authenticatedUid
    );

    const next = calculateSearchQuota(
      record,
      Date.now()
    );

    await tx.saveSearchQuota(
      authenticatedUid,
      {
        ...next,
        uid:authenticatedUid
      }
    );

    return {success:true};
  });
}
