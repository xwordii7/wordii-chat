import {
  validateRecoveryIdentity
} from "./identity.js";

import {
  isRecoveryEligible
} from "./eligibility.js";

export function createRecoveryResolver(identityService) {

  return async function resolveRecoveryAccount(body) {

    const {method,identifier} =
      validateRecoveryIdentity(body);

    const account = method === "email"
      ? await identityService.findByEmail(identifier)
      : await identityService.findByPhone(identifier);

    if (!isRecoveryEligible(account,method)) {
      return null;
    }

    if (method === "email" &&
        account.email?.toLowerCase() !== identifier) {
      return null;
    }

    if (method === "mobile" &&
        account.phoneNumber !== identifier) {
      return null;
    }

    // Additional authentication must not be bypassed.
    if (account.mfaInfo?.length) {
      return null;
    }

    return {
      uid:account.localId,
      method,
      destination:identifier
    };

  };

}
