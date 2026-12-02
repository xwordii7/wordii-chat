export function requireRecentAuthentication(
  identity
) {

  const now = Math.floor(Date.now()/1000);

  const authTime = identity?.authTime;

  if(
    !Number.isFinite(authTime) ||
    authTime > now + 30 ||
    now - authTime > 300
  ) {
    throw new Error("REAUTHENTICATION_REQUIRED");
  }

  return true;

}
