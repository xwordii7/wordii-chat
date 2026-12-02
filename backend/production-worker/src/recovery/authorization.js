export const RESET_AUTHORIZATION = Object.freeze({

  enabled: false,

  requireVerifiedRecoveryChannel: true,

  requireSingleUseChallenge: true,

  requireCurrentAccountVerification: true,

  preserveMultiFactorAuthentication: true,

  allowDirectAdminPasswordChange: false,

  allowCustomTokenAsResetProof: false,

  requireFirebaseResetAuthorization: true,

  invalidateChallengeAfterUse: true,

  exposeAccountDetails: false

});
