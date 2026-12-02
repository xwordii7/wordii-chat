export function validateRequestId(value) {

  if(
    typeof value !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value)
  ) {
    throw new Error("INVALID_REQUEST_ID");
  }

  return value.toLowerCase();

}

export async function createRequestKey(
  uid,
  requestId
) {

  const id = validateRequestId(requestId);

  const bytes = new TextEncoder().encode(
    JSON.stringify([uid,id])
  );

  const hash = await crypto.subtle.digest(
    "SHA-256",
    bytes
  );

  return Array.from(new Uint8Array(hash))
    .map(value=>
      value.toString(16).padStart(2,"0")
    )
    .join("");

}
