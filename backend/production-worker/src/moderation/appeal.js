export function createAccountAppeal({

  authenticatedUid,
  account,
  description

}) {

  if(

    typeof authenticatedUid !== "string" ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(authenticatedUid) ||
    /^__.*__$/.test(authenticatedUid) ||

    account?.uid !== authenticatedUid ||

    account.status !== "SUSPENDED" ||
    account.suspended !== true ||
    account.deleted === true ||

    typeof description !== "string" ||

    description.trim().length < 10 ||

    description.length > 1000

  ) {

    throw new Error("INVALID_APPEAL");

  }

  return {

    id:crypto.randomUUID(),

    uid:authenticatedUid,

    description:description.trim(),

    status:"PENDING",

    createdAt:Date.now(),

    schemaVersion:2

  };

}
