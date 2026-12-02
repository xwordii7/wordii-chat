import {
  validateRequestIntegrity
} from "./request-integrity.js";

import {
  isActivePending
} from "./pending-policy.js";

export async function createContactNotificationKey(
  record
) {

  await validateRequestIntegrity(record);

  if(!isActivePending(record)) {
    throw new Error("REQUEST_UNAVAILABLE");
  }

  const raw = JSON.stringify([
    "CONTACT_REQUEST",
    record.id,
    record.generation,
    record.recipientUid
  ]);

  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(raw)
  );

  return Array.from(new Uint8Array(hash))
    .map(byte=>byte.toString(16).padStart(2,"0"))
    .join("");
}
