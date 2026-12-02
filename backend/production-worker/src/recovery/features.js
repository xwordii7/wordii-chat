export function getRecoveryFeatures(env) {

  const enabled =
    env.PASSWORD_RECOVERY_ENABLED === "true";

  return {

    enabled,

    emailOTP:enabled &&
      env.RECOVERY_EMAIL_ENABLED === "true",

    mobileOTP:enabled &&
      env.RECOVERY_SMS_ENABLED === "true"

  };

}
