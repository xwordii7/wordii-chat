export async function createDirectChatId(uidA,uidB) {

  function validUid(uid) {

    return (

      typeof uid === "string" &&

      /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&

      uid.length <= 128 &&
      !/^__.*__$/.test(uid)

    );

  }

  if(

    !validUid(uidA) ||

    !validUid(uidB) ||

    uidA === uidB

  ) {

    throw new Error("INVALID_CHAT_MEMBERS");

  }

  const members = [uidA,uidB].sort();

  const bytes = new TextEncoder().encode(

    JSON.stringify(members)

  );

  const digest = await crypto.subtle.digest(

    "SHA-256",

    bytes

  );

  return "dm_" + Array.from(

    new Uint8Array(digest),

    value=>value.toString(16).padStart(2,"0")

  ).join("");

}
