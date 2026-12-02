export function createGuardianRequestId() {

  const bytes = crypto.getRandomValues(
    new Uint8Array(32)
  );

  return Array.from(bytes)
    .map(value=>
      value.toString(16).padStart(2,"0")
    )
    .join("");

}

export function isValidGuardianRequestId(id) {

  return typeof id === "string" &&
    /^[a-f0-9]{64}$/.test(id);

}
