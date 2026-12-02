import {
  getGuardianLifecycle
} from "./lifecycle.js";

export function createConsentStatusResponse(
  record,
  authenticatedUid
) {

  if(
    !authenticatedUid ||
    (
      record &&
      record.accountUid !== authenticatedUid
    )
  ) {
    throw new Error("UNAUTHORIZED");
  }

  return {

    status:getGuardianLifecycle(record),

    verificationServiceAvailable:false,

    activationAllowed:false

  };

}
