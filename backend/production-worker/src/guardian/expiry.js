export function getConsentState(
  record,
  now = Date.now()
) {

  if(!record) {
    return "NOT_REQUESTED";
  }

  if(
    record.revoked === true ||
    record.status === "REVOKED"
  ) {
    return "REVOKED";
  }

  if(record.status === "PENDING") {

    if(
      !Number.isFinite(record.requestExpiresAt) ||
      record.requestExpiresAt <= now
    ) {
      return "EXPIRED";
    }

    return "PENDING";

  }

  if(record.status === "APPROVED") {

    if(
      !Number.isFinite(record.expiresAt) ||
      record.expiresAt <= now
    ) {
      return "EXPIRED";
    }

    return "APPROVED";

  }

  if(record.status === "REJECTED") {
    return "REJECTED";
  }

  return "VERIFICATION_REQUIRED";

}
