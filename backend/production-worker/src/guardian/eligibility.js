import {
  GUARDIAN_POLICY
} from "./policy.js";

import {
  getConsentState
} from "./expiry.js";

export function hasValidGuardianConsent({
  uid,
  record,
  termsVersion,
  privacyVersion
}) {

  if(!GUARDIAN_POLICY.enabled) {
    return false;
  }

  if(!record || !uid) {
    return false;
  }

  if(record.accountUid !== uid) {
    return false;
  }

  if(
    !record.guardianUid ||
    record.guardianUid === uid
  ) {
    return false;
  }

  if(getConsentState(record) !== "APPROVED") {
    return false;
  }

  if(
    record.guardianVerified !== true ||
    record.relationshipVerified !== true ||
    record.consentGranted !== true ||
    record.revoked !== false
  ) {
    return false;
  }

  if(!record.verificationReference) {
    return false;
  }

  if(!termsVersion || !privacyVersion) {
    return false;
  }

  if(
    record.termsVersion !== termsVersion ||
    record.privacyVersion !== privacyVersion
  ) {
    return false;
  }

  return true;

}
