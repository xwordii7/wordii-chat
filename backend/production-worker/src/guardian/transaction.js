import {
  GUARDIAN_POLICY
} from "./policy.js";

import {
  createConsentRecord
} from "./record.js";

import {
  canCreateConsentRequest
} from "./request-guard.js";

export async function createConsentTransaction({
  database,
  identity,
  eligibility
}) {

  if(!GUARDIAN_POLICY.enabled) {
    throw new Error("SERVICE_DISABLED");
  }

  if(
    !identity?.uid ||
    identity.emailVerified !== true
  ) {
    throw new Error("UNAUTHORIZED");
  }

  if(
    eligibility?.uid !== identity.uid ||
    eligibility?.ageGroup !== "teen" ||
    eligibility?.allowed !== true
  ) {
    throw new Error("NOT_ELIGIBLE");
  }

  return database.transaction(
    identity.uid,
    async tx=>{

      if(!canCreateConsentRequest(tx.record)) {
        throw new Error("REQUEST_ALREADY_EXISTS");
      }

      const record = createConsentRecord(
        identity.uid
      );

      await tx.create(record);

      return {
        status:"PENDING",
        activationAllowed:false
      };

    }
  );

}
