export function buildRevokedConsent(
  record,
  guardianIdentity
) {

  if(!record || !guardianIdentity?.uid ||
     guardianIdentity.emailVerified !== true) {
    throw new Error("UNAUTHORIZED");
  }

  if(
    guardianIdentity.uid !== record.guardianUid ||
    guardianIdentity.uid === record.accountUid
  ) {
    throw new Error("UNAUTHORIZED");
  }

  if(record.status === "REVOKED") {
    return record;
  }

  if(record.status !== "APPROVED") {
    throw new Error("INVALID_CONSENT_STATE");
  }

  return {

    ...record,

    status:"REVOKED",

    revoked:true,

    consentGranted:false,

    revokedAt:Date.now()

  };

}
