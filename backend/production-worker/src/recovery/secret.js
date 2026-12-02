export function getRecoverySecret(env) {

  const secret = env.PASSWORD_RECOVERY_HMAC_SECRET;

  if (
    typeof secret !== "string" ||
    secret.length < 32
  ) {
    throw new Error("RECOVERY_SECRET_UNAVAILABLE");
  }

  return secret;

}
