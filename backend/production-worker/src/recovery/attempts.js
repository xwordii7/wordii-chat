import { RECOVERY_LIMITS } from "./limits.js";

export function createRecoveryAttempts(storage) {

  return {

    async registerAttempt(challengeId) {

      return storage.transaction(async tx => {

        const state = await tx.get(
          "password-recovery"
        );

        if (
          !state ||
          state.challengeId !== challengeId ||
          state.expiresAt <= Date.now() ||
          state.consumed ||
          state.verified
        ) {
          return {
            allowed:false,
            reason:"SESSION_EXPIRED"
          };
        }

        if (
          state.attempts >=
          RECOVERY_LIMITS.maxVerificationAttempts
        ) {
          return {
            allowed:false,
            reason:"RATE_LIMITED"
          };
        }

        state.attempts++;

        await tx.put(
          "password-recovery",state
        );

        return {
          allowed:true,
          remaining:
            RECOVERY_LIMITS.maxVerificationAttempts -
            state.attempts
        };

      });

    }

  };

}
