import {
  getRecoverySecret
} from "./secret.js";

export async function createChallengeKey(
  env,challengeId
) {

  if(!/^[a-f0-9]{64}$/.test(challengeId)) {
    throw new Error("INVALID_CHALLENGE");
  }

  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getRecoverySecret(env)),
    {name:"HMAC",hash:"SHA-256"},
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(
      JSON.stringify([
        "wordii-recovery-challenge",
        challengeId
      ])
    )
  );

  return Array.from(
    new Uint8Array(signature),
    byte=>byte.toString(16).padStart(2,"0")
  ).join("");

}
