export function publicRecoveryChallenge(state) {

  return {

    accepted:true,

    challengeId:state.challengeId,

    method:state.method,

    expiresAt:state.expiresAt,

    resendAt:state.resendAt,

    message:
      "If an eligible account exists, a verification code will be sent."

  };

}
