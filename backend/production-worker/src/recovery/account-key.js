import {
  getRecoverySecret
} from "./secret.js";

export async function createRecoveryAccountKey(env,uid) {

  if(typeof uid !== "string" || !uid) {
    throw new Error("INVALID_ACCOUNT");
  }

  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getRecoverySecret(env)),
    {
      name:"HMAC",
      hash:"SHA-256"
    },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(
      JSON.stringify(["recovery-account",uid])
    )
  );

  return Array.from(
    new Uint8Array(signature),
    byte => byte.toString(16).padStart(2,"0")
  ).join("");

}
