export async function invalidateRecoveryChallenge(
  storage,challengeId
) {

  return storage.transaction(async tx => {

    const state = await tx.get(
      "password-recovery"
    );

    if (
      !state ||
      state.challengeId !== challengeId
    ) {
      return {ok:false};
    }

    state.consumed = true;
    state.consumedAt = Date.now();

    delete state.hash;

    await tx.put(
      "password-recovery",state
    );

    return {ok:true};

  });

}
