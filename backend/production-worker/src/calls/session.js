export function createCallSession({
  callerUid,
  recipientUid,
  type,
  permissionVerified=false
}) {
  if (permissionVerified!==true) {
    throw new Error("Call not authorized");
  }

  const validUid = uid =>
    typeof uid === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&
    !/^__.*__$/.test(uid);

  if (!validUid(callerUid) ||
      !validUid(recipientUid) ||
      callerUid===recipientUid ||
      !["voice","video"].includes(type)) {
    throw new Error("Invalid call");
  }

  const now = Date.now();

  return {
    id:crypto.randomUUID(),

    callerUid,
    recipientUid,

    participants:[
      callerUid,
      recipientUid
    ],

    type,
    state:"ringing",

    createdAt:now,
    ringingExpiresAt:now+30000,

    acceptedAt:null,
    connectedAt:null,
    endedAt:null,

    schemaVersion:1
  };
}
