export function createInvitationToken() {

  const bytes = crypto.getRandomValues(
    new Uint8Array(32)
  );

  return Array.from(bytes)
    .map(value=>
      value.toString(16).padStart(2,"0")
    )
    .join("");

}

export async function hashInvitationToken(token) {

  if(
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    throw new Error("INVALID_TOKEN");
  }

  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );

  return Array.from(new Uint8Array(hash))
    .map(value=>
      value.toString(16).padStart(2,"0")
    )
    .join("");

}
