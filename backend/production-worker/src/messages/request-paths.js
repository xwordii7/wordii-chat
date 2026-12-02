export function requestPath(key) {

  if(
    typeof key !== "string" ||
    !/^[a-f0-9]{64}$/.test(key)
  ) {
    throw new Error("INVALID_REQUEST_KEY");
  }

  return `v2MessageRequests/${key}`;

}

export async function rateLimitPath(uid) {

  if(typeof uid !== "string" || !uid) {
    throw new Error("INVALID_UID");
  }

  const hash = await crypto.subtle.digest(

    "SHA-256",

    new TextEncoder().encode(uid)

  );

  const key = Array.from(new Uint8Array(hash))
    .map(value=>
      value.toString(16).padStart(2,"0")
    )
    .join("");

  return `v2MessageRateLimits/${key}`;

}
