import {
  sendRecoveryOTPEmail
} from "./mailer.js";

import {
  registerRecoveryChallenge
} from "./register-challenge.js";

import {
  abortRecoveryChallenge
} from "./abort-challenge.js";

import {
  RECOVERY_DELIVERY
} from "./delivery-config.js";

export async function deliverRecoveryChallenge(
  env,store,account
) {

  if (
    !RECOVERY_DELIVERY.emailEnabled ||
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    env.RECOVERY_EMAIL_ENABLED !== "true" ||
    account?.method !== "email" ||
    !account.uid ||
    !account.destination ||
    !env.OTP_TEST_UID ||
    account.uid !== env.OTP_TEST_UID
  ) {
    return {delivered:false};
  }

  let challenge = null;

  try {

    challenge = await store.createChallenge(
      account.uid,"email"
    );

    if(!challenge.allowed) {
      return {delivered:false};
    }

    await registerRecoveryChallenge(
      env,
      account.uid,
      challenge
    );

    await sendRecoveryOTPEmail(
      env,
      account.destination,
      challenge.otp
    );

    return {
      delivered:true,
      challengeId:challenge.challengeId,
      expiresAt:challenge.expiresAt,
      resendAt:challenge.resendAt
    };

  } catch {

    if(challenge?.challengeId) {

      await abortRecoveryChallenge(
        env,store,challenge.challengeId
      ).catch(()=>{});

    }

    return {delivered:false};

  }

}
