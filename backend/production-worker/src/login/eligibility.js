import {
  readAccountStatus
} from "./account-status.js";

export function createEligibilityChecker(
  database, legalPolicy
) {
  return async function checkAccountEligibility(uid) {
    try {
      const result = await readAccountStatus(
        database,
        uid,
        legalPolicy
      );

      return (
        result.allowed === true &&
        result.reason === "ACTIVE"
      );

    } catch {
      return false;
    }
  };
}
