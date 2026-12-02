export function parseKwsVerificationEvent(
  event, expected
) {
  if (!event || typeof event !== "object") {
    throw new Error("INVALID_EVENT");
  }

  if (
    event.name !== "parent-verified" ||
    !expected?.orgId ||
    !expected?.productId ||
    event.orgId !== expected.orgId ||
    event.productId !== expected.productId
  ) {
    throw new Error("INVALID_EVENT_SOURCE");
  }

  const payload = event.payload;

  if (
    !payload ||
    payload.status?.verified !== true ||
    typeof payload.status.transactionId !== "string" ||
    !payload.status.transactionId
  ) {
    throw new Error("VERIFICATION_INCOMPLETE");
  }

  const time = Date.parse(event.time);

  if (!Number.isFinite(time) || time > Date.now()) {
    throw new Error("INVALID_EVENT_TIME");
  }

  return {
    transactionId: payload.status.transactionId,
    verificationTime: time,
    reportedAdultVerified: true,
    adultVerified: false,
    relationshipVerified: false,
    consentGranted: false,
    activationAllowed: false
  };
}
