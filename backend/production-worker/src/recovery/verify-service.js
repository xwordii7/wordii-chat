import {
  resolveRecoveryChallenge
} from "./resolve-challenge.js";

export async function verifyRecoveryOTP(
  env,challengeId,otp
) {

  if (
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    env.RECOVERY_EMAIL_ENABLED !== "true" ||
    typeof challengeId !== "string" ||
    !/^[a-f0-9]{64}$/.test(challengeId) ||
    typeof otp !== "string" ||
    !/^[0-9]{6}$/.test(otp)
  ) {
    return {verified:false};
  }

  try {

    const store = await resolveRecoveryChallenge(
      env,challengeId
    );

    if(!store) {
      return {verified:false};
    }

    const result = await store.verifyChallenge(
      challengeId,otp
    );

    return {
      verified:result?.verified === true,
      resetAuthorized:false
    };

  } catch {

    return {
      verified:false,
      resetAuthorized:false
    };

  }

}
