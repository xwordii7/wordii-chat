export async function createRelationshipId(
  firstUid,
  secondUid
) {

  if(
    typeof firstUid !== "string" ||
    typeof secondUid !== "string" ||
    !firstUid ||
    !secondUid ||
    firstUid === secondUid
  ) {
    throw new Error("INVALID_RELATIONSHIP");
  }

  const members = [
    firstUid,
    secondUid
  ].sort();

  const bytes = new TextEncoder().encode(
    JSON.stringify(members)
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
