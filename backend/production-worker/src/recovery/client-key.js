import {
  getRecoverySecret
} from "./secret.js";

export async function createRecoveryClientKey(
  env,request
) {

  const ip = request.headers.get(
    "CF-Connecting-IP"
  );

  if(
    !ip ||
    ip.length > 64 ||
    !/^[0-9a-fA-F:.]+$/.test(ip)
  ) {
    throw new Error("CLIENT_UNAVAILABLE");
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
      JSON.stringify(["recovery-client",ip])
    )
  );

  return Array.from(
    new Uint8Array(signature),
    b => b.toString(16).padStart(2,"0")
  ).join("");

}
