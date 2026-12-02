const encoder = new TextEncoder();
const decoder = new TextDecoder();

function encode(bytes) {
  return btoa(String.fromCharCode(...bytes));
}

function decode(value) {
  return Uint8Array.from(
    atob(value), c => c.charCodeAt(0)
  );
}

async function importKey(secret) {
  if (!secret) {
    throw new Error("Encryption key missing");
  }

  const bytes = decode(secret);

  if (bytes.length !== 32) {
    throw new Error("Invalid encryption key");
  }

  return crypto.subtle.importKey(
    "raw",
    bytes,
    "AES-GCM",
    false,
    ["encrypt","decrypt"]
  );
}

export async function encryptRoomValue(
  value,secret,context
) {
  const key = await importKey(secret);

  const iv = crypto.getRandomValues(
    new Uint8Array(12)
  );

  const encrypted = await crypto.subtle.encrypt(
    {
      name:"AES-GCM",
      iv,
      additionalData:encoder.encode(context)
    },
    key,
    encoder.encode(value)
  );

  return "v1." + encode(iv) + "." +
    encode(new Uint8Array(encrypted));
}

export async function decryptRoomValue(
  value,secret,context
) {
  const parts = value.split(".");

  if (parts.length !== 3 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted value");
  }

  const key = await importKey(secret);

  const decrypted = await crypto.subtle.decrypt(
    {
      name:"AES-GCM",
      iv:decode(parts[1]),
      additionalData:encoder.encode(context)
    },
    key,
    decode(parts[2])
  );

  return decoder.decode(decrypted);
}
