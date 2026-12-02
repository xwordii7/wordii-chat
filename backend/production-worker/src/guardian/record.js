import {
  createGuardianRequestId
} from "./request-id.js";

import {
  GUARDIAN_POLICY
} from "./policy.js";

export function createConsentRecord(uid) {

  if(
    typeof uid !== "string" ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(uid) ||
    ["__proto__", "constructor", "prototype"].includes(uid)
  ) {
    throw new Error("INVALID_ACCOUNT");
  }

  const now = Date.now();

  return {

    requestId:createGuardianRequestId(),

    accountUid:uid,

    guardianUid:null,

    status:"PENDING",

    guardianVerified:false,

    relationshipVerified:false,

    consentGranted:false,

    revoked:false,

    termsVersion:null,

    privacyVersion:null,

    verificationReference:null,

    createdAt:now,

    requestExpiresAt:
      now +
      GUARDIAN_POLICY.requestExpiryHours *
      3600000,

    approvedAt:null,

    expiresAt:null,

    revokedAt:null

  };

}
