export function generateRecoveryOTP() {

  const buffer = new Uint32Array(1);
  const range = 1000000;
  const limit = Math.floor(
    4294967296 / range
  ) * range;

  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);

  return String(buffer[0] % range)
    .padStart(6,"0");

}

export function generateRecoveryNonce() {

  const bytes = crypto.getRandomValues(
    new Uint8Array(32)
  );

  return Array.from(bytes,b=>
    b.toString(16).padStart(2,"0")
  ).join("");

}

export async function hashRecoveryOTP(
  secret,uid,nonce,otp
) {

  if (typeof secret !== "string" ||
      secret.length < 32) {
    throw new Error("RECOVERY_SECRET_REQUIRED");
  }

  const encoder = new TextEncoder();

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
    encoder.encode(
      JSON.stringify([
        "wordii-password-recovery",
        uid,
        nonce,
        otp
      ])
    )
  );

  return Array.from(
    new Uint8Array(signature),
    b=>b.toString(16).padStart(2,"0")
  ).join("");

}
