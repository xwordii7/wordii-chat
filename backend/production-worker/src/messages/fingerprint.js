export async function createMessageFingerprint(
  message
) {

  const content = JSON.stringify([

    message.chatId,

    message.type,

    message.text,

    message.replyTo ?? null

  ]);

  const hash = await crypto.subtle.digest(

    "SHA-256",

    new TextEncoder().encode(content)

  );

  return Array.from(new Uint8Array(hash))
    .map(value=>
      value.toString(16).padStart(2,"0")
    )
    .join("");

}
