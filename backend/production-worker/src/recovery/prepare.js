import {
  generateRecoveryOTP,
  hashRecoveryOTP
} from "./crypto.js";

import {
  createRecoveryChallenge
} from "./challenge.js";

export async function prepareRecoveryChallenge(
  secret,uid,method
) {

  if(typeof uid !== "string" || !uid) {
    throw new Error("INVALID_ACCOUNT");
  }

  const challenge =
    createRecoveryChallenge(method);

  const otp = generateRecoveryOTP();

  const hash = await hashRecoveryOTP(
    secret,
    uid,
    challenge.challengeId,
    otp
  );

  return {

    otp,

    state:{
      ...challenge,
      uid,
      hash
    }

  };

}
