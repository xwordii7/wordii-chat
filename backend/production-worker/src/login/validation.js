export function validateLoginRequest(body) {

  if (
    !body ||
    typeof body.username !== "string" ||
    typeof body.password !== "string"
  ) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const username = body.username
    .trim()
    .toLowerCase()
    .replace(/^@/,"");

  const modern =
    /^[a-z0-9_.]{3,24}$/.test(username) &&
    !username.startsWith(".") &&
    !username.endsWith(".") &&
    !username.includes("..") &&
    !/^__.*__$/.test(username);

  const legacy =
    /^[a-z0-9_]{3,15}#[0-9]{3}$/.test(username);

  if (
    (!modern && !legacy) ||
    !body.password ||
    body.password.length > 4096
  ) {
    throw new Error("INVALID_CREDENTIALS");
  }

  return {
    username,
    password:body.password
  };

}
