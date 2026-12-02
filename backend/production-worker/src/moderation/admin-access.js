export function requireModerator(identity) {

  const now = Math.floor(Date.now()/1000);

  if(

    !identity?.uid ||

    identity.emailVerified !== true ||

    identity.claims?.admin !== true ||

    !Number.isSafeInteger(identity.authTime) ||
    identity.authTime <= 0 ||

    identity.authTime > now ||

    now-identity.authTime > 300

  ) {

    throw new Error("ADMIN_ACCESS_DENIED");

  }

  return identity.uid;

}
