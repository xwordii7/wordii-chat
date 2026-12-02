export function getUsernameKey(raw) {

  if(typeof raw !== "string") {
    throw new Error("INVALID_USERNAME");
  }

  const username = raw
    .trim()
    .toLowerCase()
    .replace(/^@/,"");

  const legacy = username.match(
    /^([a-z0-9_]{3,15})#([0-9]{3})$/
  );

  if(legacy) {
    return `${legacy[1]}-${legacy[2]}`;
  }

  if(
    /^[a-z0-9_.]{3,24}$/.test(username) &&
    !username.startsWith(".") &&
    !username.endsWith(".") &&
    !username.includes("..") &&
    !/^__.*__$/.test(username)
  ) {
    return username;
  }

  throw new Error("INVALID_USERNAME");

}
