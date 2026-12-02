import {
  GUARDIAN_POLICY
} from "./policy.js";

export function canApproveConsent(
  record,
  guardian,
  verification
) {

  if(!GUARDIAN_POLICY.enabled) {
    return false;
  }

  if(!record || !guardian || !verification) {
    return false;
  }

  if(record.status !== "PENDING") {
    return false;
  }

  if(
    !Number.isSafeInteger(record.requestExpiresAt) ||
    record.requestExpiresAt <= Date.now()
  ) {
    return false;
  }

  if(record.revoked !== false) {
    return false;
  }

  if(
    !guardian.uid ||
    guardian.uid === record.accountUid
  ) {
    return false;
  }

  if(guardian.emailVerified !== true) {
    return false;
  }

  if(
    verification.guardianUid !== guardian.uid ||
    verification.accountUid !== record.accountUid ||
    verification.requestId !== record.requestId
  ) {
    return false;
  }

  if(
    verification.adultVerified !== true ||
    verification.relationshipVerified !== true
  ) {
    return false;
  }

  // Remain disabled until a trusted independent
  // verification service is integrated.

  return false;

}
