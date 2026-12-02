import {
  verifyMobileToken
} from "./mobile-token.js";

import {
  verifyCurrentRecoveryAccount
} from "./current-account.js";

import {
  validateMobileSession
} from "./mobile-session-guard.js";

export async function checkMobileAuthorization(
  request,env
) {

  try {

    const identity = await verifyMobileToken(
      request,env
    );

    const account = await verifyCurrentRecoveryAccount(
      env,identity
    );

    const valid = validateMobileSession(
      identity,
      account,
      env.OTP_TEST_UID
    );

    return {
      identityVerified:valid === true,
      resetAuthorized:false
    };

  } catch {

    return {
      identityVerified:false,
      resetAuthorized:false
    };

  }

}
