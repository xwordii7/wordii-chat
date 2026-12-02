import {
  hashRecoveryOTP
} from "./crypto.js";

import {
  compareRecoveryHashes
} from "./compare.js";

import {
  getChallengeStatus
} from "./state.js";

export async function verifyRecoveryChallenge(
  storage,secret,challengeId,otp
) {

  const invalid = {
    verified:false,
    error:"INVALID_OTP"
  };

  if (
    typeof otp !== "string" ||
    !/^[0-9]{6}$/.test(otp)
  ) {
    return invalid;
  }

  return storage.transaction(async tx => {

    const state = await tx.get(
      "password-recovery"
    );

    if (
      !state ||
      state.challengeId !== challengeId ||
      getChallengeStatus(state) !== "PENDING"
    ) {
      return invalid;
    }

    const hash = await hashRecoveryOTP(
      secret,
      state.uid,
      state.challengeId,
      otp
    );

    state.attempts++;

    if (
      !compareRecoveryHashes(hash,state.hash)
    ) {

      await tx.put(
        "password-recovery",state
      );

      return invalid;

    }

    state.verified = true;
    state.verifiedAt = Date.now();

    delete state.hash;

    await tx.put(
      "password-recovery",state
    );

    return {verified:true};

  });

}
