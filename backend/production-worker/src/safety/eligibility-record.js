export function validateEligibilityRecord({
  uid,
  record,
  now = Date.now()
}) {
  const denied = {
    uid,
    allowed: false,
    adultVerified: false,
    validUntil: 0
  };

  if (
    !uid ||
    !record ||
    record.uid !== uid ||
    record.revoked === true ||
    record.status !== "VERIFIED" ||
    record.adultVerified !== true ||
    !Number.isSafeInteger(record.validUntil) ||
    record.validUntil <= now
  ) {
    return denied;
  }

  // Independent verification provider integration
  // is required before granting account access.
  return denied;
}
