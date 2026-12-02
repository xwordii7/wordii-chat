export const CONSENT_STATES = Object.freeze({
  REQUIRED: "REQUIRED",
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  EXPIRED: "EXPIRED",
  REVOKED: "REVOKED"
});

export function getGuardianLifecycle(record, now = Date.now()) {
  if (!record) return CONSENT_STATES.REQUIRED;

  if (
    record.revoked === true ||
    record.status === "REVOKED"
  ) {
    return CONSENT_STATES.REVOKED;
  }

  if (record.status === "REJECTED") {
    return CONSENT_STATES.REJECTED;
  }

  const expiry = record.status === "PENDING"
    ? record.requestExpiresAt
    : record.expiresAt;

  if (
    !Number.isFinite(expiry) ||
    expiry <= now
  ) {
    return CONSENT_STATES.EXPIRED;
  }

  if (record.status === "APPROVED") {
    if (
      record.guardianVerified !== true ||
      record.relationshipVerified !== true ||
      record.consentGranted !== true ||
      record.revoked !== false ||
      !record.guardianUid ||
      !record.accountUid ||
      record.guardianUid === record.accountUid ||
      !record.verificationReference
    ) {
      return CONSENT_STATES.REQUIRED;
    }

    return CONSENT_STATES.APPROVED;
  }

  if (record.status === "PENDING") {
    return CONSENT_STATES.PENDING;
  }

  return CONSENT_STATES.REQUIRED;
}
