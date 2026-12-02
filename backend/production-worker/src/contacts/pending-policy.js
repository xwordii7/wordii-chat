export const PENDING_LIMITS = Object.freeze({
  incoming:20,
  outgoing:20,
  expiryMs:604800000
});

export function enforcePendingCapacity({
  outgoingCount,
  incomingCount
}) {

  if(
    !Number.isSafeInteger(outgoingCount) ||
    !Number.isSafeInteger(incomingCount) ||
    outgoingCount < 0 ||
    incomingCount < 0
  ) {
    throw new Error("INVALID_PENDING_COUNT");
  }

  if(
    outgoingCount >= PENDING_LIMITS.outgoing ||
    incomingCount >= PENDING_LIMITS.incoming
  ) {
    throw new Error("CONTACT_UNAVAILABLE");
  }

  return true;
}

export function isActivePending(
  record,
  now = Date.now()
) {

  return Boolean(
    record?.status === "PENDING" &&
    Number.isSafeInteger(record.createdAt) &&
    Number.isSafeInteger(record.expiresAt) &&
    record.createdAt > 0 &&
    record.createdAt <= now &&
    record.expiresAt > now &&
    record.expiresAt-record.createdAt <=
      PENDING_LIMITS.expiryMs
  );
}
