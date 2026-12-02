let session = null;

export function setMobileRecoverySession(data) {

  if(
    typeof data?.verificationId !== "string" ||
    !data.verificationId
  ) {
    throw new Error("INVALID_SESSION");
  }

  session = {

    verificationId:data.verificationId,

    createdAt:Date.now(),

    expiresAt:Date.now()+300000

  };

}

export function getMobileRecoverySession() {

  if(!session) return null;

  if(Date.now() >= session.expiresAt) {

    clearMobileRecoverySession();

    return null;

  }

  return {...session};

}

export function clearMobileRecoverySession() {

  session = null;

}
