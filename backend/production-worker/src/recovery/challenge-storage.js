export function createChallengeStorage(storage) {

  return {

    async save(state) {

      if (
        !state ||
        !state.challengeId ||
        !state.hash ||
        state.expiresAt <= Date.now()
      ) {
        throw new Error("INVALID_CHALLENGE");
      }

      return storage.transaction(async tx => {

        const previous = await tx.get(
          "password-recovery"
        );

        if (
          previous &&
          previous.resendAt > Date.now()
        ) {
          throw new Error("RESEND_COOLDOWN");
        }

        await tx.put(
          "password-recovery",
          state
        );

        return {ok:true};

      });

    }

  };

}
