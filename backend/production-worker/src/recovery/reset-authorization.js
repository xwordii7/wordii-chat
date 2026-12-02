import {
  RESET_POLICY
} from "./reset-policy.js";

export function getResetAuthorizationStatus() {

  return {

    available:false,

    resetAuthorized:false,

    policyEnabled:RESET_POLICY.enabled,

    reason:"FIREBASE_AUTHORIZATION_PENDING"

  };

}
