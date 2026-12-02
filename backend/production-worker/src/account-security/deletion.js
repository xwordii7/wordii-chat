export function createDeletionRequest({

  identity,
  confirmed

}) {

  const now = Math.floor(Date.now()/1000);

  if(

    !identity?.uid ||

    identity.emailVerified !== true ||

    !Number.isSafeInteger(identity.authTime) ||
    identity.authTime <= 0 ||

    identity.authTime > now ||

    now-identity.authTime > 300 ||

    confirmed !== true

  ) {

    throw new Error("REAUTHENTICATION_REQUIRED");

  }

  return {

    id:crypto.randomUUID(),

    uid:identity.uid,

    status:"PENDING",

    requestedAt:Date.now(),

    schemaVersion:2

  };

}
