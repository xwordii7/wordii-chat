export function parseLoginIdentity(value) {

  const input = String(value || "").trim();

  if (!input) {
    throw new Error("Enter username or Gmail.");
  }

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input)) {
    return {
      type:"email",
      value:input.toLowerCase()
    };
  }

  const username = input
    .toLowerCase()
    .replace(/^@/,"");

  const modern =
    /^[a-z0-9_.]{3,24}$/;

  const legacy =
    /^[a-z0-9_]{3,15}#[0-9]{3}$/;

  if (legacy.test(username)) {
    return {
      type:"username",
      value:username,
      legacy:true
    };
  }

  if (
    modern.test(username) &&
    !username.startsWith(".") &&
    !username.endsWith(".") &&
    !username.includes("..")
  ) {
    return {
      type:"username",
      value:username,
      legacy:false
    };
  }

  throw new Error("Enter a valid username or Gmail.");

}
