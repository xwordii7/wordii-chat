import { CONTACT_CONFIG } from "./config.js";

export function createContactRequest({

  senderUid,

  recipientUid

}) {

  if(

    typeof senderUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(senderUid) ||
    /^__.*__$/.test(senderUid) ||

    typeof recipientUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(recipientUid) ||
    /^__.*__$/.test(recipientUid) ||

    senderUid === recipientUid

  ) {

    throw new Error("INVALID_CONTACT");

  }

  const now = Date.now();

  return {

    id:crypto.randomUUID(),

    senderUid,

    recipientUid,

    status:"PENDING",

    createdAt:now,

    expiresAt:now+
      CONTACT_CONFIG.requestExpiryMs,

    schemaVersion:2

  };

}

export function resolveContactRequest({

  record,

  authenticatedUid,

  action

}) {

  if(

    !record ||

    record.status !== "PENDING" ||

    !Number.isFinite(record.expiresAt) ||
    record.expiresAt <= Date.now()

  ) {

    throw new Error("REQUEST_UNAVAILABLE");

  }

  if(action === "cancel") {

    if(record.senderUid !== authenticatedUid) {

      throw new Error("ACCESS_DENIED");

    }

    return {status:"CANCELLED"};

  }

  if(record.recipientUid !== authenticatedUid) {

    throw new Error("ACCESS_DENIED");

  }

  if(action === "accept") {

    return {

      status:"APPROVED",

      approvedAt:Date.now()

    };

  }

  if(action === "reject") {

    return {status:"REJECTED"};

  }

  throw new Error("INVALID_ACTION");

}
