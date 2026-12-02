export async function cleanupRecoveryStorage(storage) {

  return storage.transaction(async tx => {

    const now = Date.now();

    const state = await tx.get(
      "password-recovery"
    );

    if (
      state &&
      (state.expiresAt <= now || state.consumed)
    ) {

      await tx.delete("password-recovery");

    }

    const history =
      await tx.get("recovery-quota") || [];

    const active = history.filter(
      time => time > now-86400000
    );

    if(active.length) {

      await tx.put("recovery-quota",active);

    } else {

      await tx.delete("recovery-quota");

    }

  });

}
