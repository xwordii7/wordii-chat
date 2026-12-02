let session = null;

export function setRecoverySession(data) {

  if(
    !data ||
    typeof data.challengeId !== "string" ||
    !["email","mobile"].includes(data.method) ||
    !Number.isFinite(data.expiresAt) ||
    data.expiresAt <= Date.now()
  ) {
    throw new Error("INVALID_RECOVERY_SESSION");
  }

  session = Object.freeze({

    challengeId:data.challengeId,

    method:data.method,

    expiresAt:data.expiresAt

  });

}

export function getRecoverySession() {

  if(!session) return null;

  if(Date.now() >= session.expiresAt) {

    session = null;

    return null;

  }

  return session;

}

export function clearRecoverySession() {

  session = null;

}
