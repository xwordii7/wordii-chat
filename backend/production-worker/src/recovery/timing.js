import {
  RECOVERY_LIMITS
} from "./limits.js";

export function createRecoveryTiming(now=Date.now()) {

  return {

    createdAt:now,

    expiresAt:now +
      RECOVERY_LIMITS.otpExpirySeconds*1000,

    resendAt:now +
      RECOVERY_LIMITS.resendCooldownSeconds*1000

  };

}

export function isRecoveryExpired(state) {

  return !state ||
    !Number.isFinite(state.expiresAt) ||
    Date.now() >= state.expiresAt;

}

export function canResendRecoveryOTP(state) {

  return Boolean(
    state &&
    Number.isFinite(state.resendAt) &&
    Date.now() >= state.resendAt
  );

}
