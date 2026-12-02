let activeChallenge = null;

export function beginRecoveryFlow(data) {

  if(
    typeof data?.challengeId !== "string" ||
    !/^[a-f0-9]{64}$/.test(data.challengeId) ||
    !["email","mobile"].includes(data.method) ||
    !Number.isFinite(data.expiresAt) ||
    data.expiresAt <= Date.now()
  ) {
    throw new Error("INVALID_RECOVERY_SESSION");
  }

  activeChallenge = {

    challengeId:data.challengeId,

    method:data.method,

    expiresAt:data.expiresAt

  };

}

export function getRecoveryFlow() {

  if(!activeChallenge) return null;

  if(Date.now() >= activeChallenge.expiresAt) {

    clearRecoveryFlow();

    return null;

  }

  return {...activeChallenge};

}

export function clearRecoveryFlow() {

  activeChallenge = null;

}
