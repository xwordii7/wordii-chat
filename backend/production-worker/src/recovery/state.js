import {
  RECOVERY_LIMITS
} from "./limits.js";

export function getChallengeStatus(state) {

  if(!state) {
    return "UNAVAILABLE";
  }

  if(state.consumed) {
    return "CONSUMED";
  }

  if(
    !Number.isFinite(state.expiresAt) ||
    Date.now() >= state.expiresAt
  ) {
    return "EXPIRED";
  }

  if(state.verified) {
    return "VERIFIED";
  }

  if(
    state.attempts >=
    RECOVERY_LIMITS.maxVerificationAttempts
  ) {
    return "LOCKED";
  }

  return "PENDING";

}
