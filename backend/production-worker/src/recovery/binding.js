export function getRecoveryStore(env,accountKey) {

  if (
    env.PASSWORD_RECOVERY_ENABLED !== "true"
  ) {
    throw new Error("RECOVERY_DISABLED");
  }

  if (!env.RECOVERY_STORE) {
    throw new Error("RECOVERY_STORE_UNAVAILABLE");
  }

  if (
    typeof accountKey !== "string" ||
    !/^[a-f0-9]{64}$/.test(accountKey)
  ) {
    throw new Error("INVALID_ACCOUNT_KEY");
  }

  const id = env.RECOVERY_STORE.idFromName(
    "password-recovery:" + accountKey
  );

  return env.RECOVERY_STORE.get(id);

}
