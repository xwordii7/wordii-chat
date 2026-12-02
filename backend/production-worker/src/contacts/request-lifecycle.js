import {
  validateRequestIntegrity
} from "./request-integrity.js";

import {
  isActivePending
} from "./pending-policy.js";

export async function getRequestLifecycle(
  record,
  now = Date.now()
) {

  if(record === null) {
    return "NOT_REQUESTED";
  }

  await validateRequestIntegrity(record);

  if(
    !Number.isSafeInteger(now) ||
    !Number.isSafeInteger(record.createdAt) ||
    !Number.isSafeInteger(record.expiresAt) ||
    record.createdAt <= 0 ||
    record.createdAt > now ||
    record.expiresAt <= record.createdAt
  ) {
    throw new Error("INVALID_REQUEST_LIFECYCLE");
  }

  switch(record.status) {

    case "PENDING":

      if(record.expiresAt <= now) {
        return "EXPIRED";
      }

      if(!isActivePending(record,now)) {
        throw new Error("INVALID_PENDING_REQUEST");
      }

      return "PENDING";

    case "APPROVED":
      return "APPROVED";

    case "REJECTED":
      return "REJECTED";

    case "CANCELLED":
      return "CANCELLED";

    default:
      throw new Error("INVALID_REQUEST_STATUS");
  }
}
