const EVENTS = new Set([

  "CONSENT_REQUESTED",

  "VERIFICATION_COMPLETED",

  "CONSENT_APPROVED",

  "CONSENT_REJECTED",

  "CONSENT_REVOKED",

  "CONSENT_EXPIRED"

]);

export function createConsentAuditEvent(
  event,
  requestId
) {

  if(!EVENTS.has(event)) {
    throw new Error("INVALID_EVENT");
  }

  if(
    typeof requestId !== "string" ||
    !/^[a-f0-9]{64}$/.test(requestId)
  ) {
    throw new Error("INVALID_REQUEST");
  }

  return {

    event,

    requestId,

    createdAt:Date.now(),

    schemaVersion:1

  };

}
