export const RESET_POLICY = Object.freeze({

  enabled:false,

  authorizationExpirySeconds:300,

  requireVerifiedChallenge:true,

  requireSingleUseAuthorization:true,

  requireCurrentAccountCheck:true,

  preserveMFA:true,

  allowDirectPasswordUpdate:false,

  allowAuthenticationBypass:false,

  allowCustomTokenAsResetProof:false,

  exposeAccountDetails:false,

  logResetAuthorization:false

});
