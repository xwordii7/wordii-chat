export const CONSENT_STATUS = Object.freeze({

  NOT_REQUESTED:"NOT_REQUESTED",

  PENDING:"PENDING",

  VERIFICATION_REQUIRED:"VERIFICATION_REQUIRED",

  APPROVED:"APPROVED",

  REJECTED:"REJECTED",

  REVOKED:"REVOKED",

  EXPIRED:"EXPIRED"

});

export function isConsentApproved(record) {

  if(!record) return false;

  if(record.status !== CONSENT_STATUS.APPROVED) {
    return false;
  }

  if(record.guardianVerified !== true) {
    return false;
  }

  if(record.revoked === true) {
    return false;
  }

  const expiry = record.expiresAt;

  if(
    !Number.isFinite(expiry) ||
    expiry <= Date.now()
  ) {
    return false;
  }

  return true;

}
