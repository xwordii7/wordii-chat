import {
  getConsentState
} from "./expiry.js";

export function canCreateConsentRequest(record) {

  if(!record) return true;

  const state = getConsentState(record);

  if(
    state === "PENDING" ||
    state === "APPROVED" ||
    state === "VERIFICATION_REQUIRED"
  ) {
    return false;
  }

  // Existing records require a separate
  // reviewed renewal workflow.

  return false;

}
