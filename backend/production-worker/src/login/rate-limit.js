import { LOGIN_SECURITY } from "./config.js";

export function createLoginRateLimiter({
  repository,
  secret
}) {

  if (!secret || secret.length < 32) {
    throw new Error("RATE_LIMIT_CONFIG_INVALID");
  }

  const encoder = new TextEncoder();

  async function hash(value) {
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      {name:"HMAC",hash:"SHA-256"},
      false,
      ["sign"]
    );

    const signature = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(value)
    );

    return Array.from(new Uint8Array(signature))
      .map(byte=>byte.toString(16).padStart(2,"0"))
      .join("");
  }

  return {
    async consume({clientKey,username}) {

      if (!clientKey || !username) {
        throw new Error("RATE_LIMITED");
      }

      const usernameKey =
        await hash(JSON.stringify([
          "username-client",
          username,
          clientKey
        ]));

      const clientHash =
        await hash("client:"+clientKey);

      const allowed =
        await repository.consumeLoginAttempts({
          limits:[
            {
              key:usernameKey,
              max:LOGIN_SECURITY.maxUsernameAttempts
            },
            {
              key:clientHash,
              max:LOGIN_SECURITY.maxClientAttempts
            }
          ],
          windowSeconds:
            LOGIN_SECURITY.attemptWindowSeconds
        });

      if (allowed !== true) {
        throw new Error("RATE_LIMITED");
      }
    }
  };
}
