export const SESSION_PROTECTION = Object.freeze({

  requireValidFirebaseSignature:true,

  requireCorrectProject:true,

  requireCurrentAccount:true,

  requireNonRevokedSession:true,

  requireMatchingPhone:true,

  requireRecentAuthentication:true,

  requireAccountEligibility:true,

  preserveMFA:true,

  allowPasswordReset:false

});
