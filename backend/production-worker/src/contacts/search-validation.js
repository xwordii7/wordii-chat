export function validateUserSearch(body) {

  if(typeof body?.username !== "string") {

    throw new Error("INVALID_USERNAME");

  }

  const username = body.username
    .trim()
    .replace(/^@/,"")
    .toLowerCase();

  const modern =
    /^[a-z0-9_][a-z0-9_.]{1,22}[a-z0-9_]$/
      .test(username) &&
    !username.includes("..");

  const legacy =
    /^[a-z0-9_]{3,15}#[0-9]{3}$/
      .test(username);

  if(/^__.*__$/.test(username) || (!modern && !legacy)) {

    throw new Error("INVALID_USERNAME");

  }

  return {username};

}
