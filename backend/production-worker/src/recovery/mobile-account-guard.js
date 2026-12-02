import {
  isMobileRecoveryEligible
} from "./mobile-eligibility.js";

export function checkMobileRecoveryAccount(
  env,account,profile,phone
) {

  if (
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    env.RECOVERY_SMS_ENABLED !== "true"
  ) {
    return false;
  }

  if(!isMobileRecoveryEligible(account,phone)) {
    return false;
  }

  if (
    !env.OTP_TEST_UID ||
    account.localId !== env.OTP_TEST_UID
  ) {
    return false;
  }

  if (
    !profile ||
    profile.suspended ||
    profile.disabled ||
    profile.deleted
  ) {
    return false;
  }

  return true;

}
