export const GUARDIAN_RATE_POLICY = Object.freeze({

  maxRequestsPerHour:2,

  maxRequestsPerDay:3,

  maxRecipientRequestsPerDay:3,

  maxVerificationAttempts:5,

  minimumResendSeconds:300,

  requireAtomicCounters:true,

  requireAccountRateLimit:true,

  requireRecipientRateLimit:true,

  requireClientRateLimit:true,

  logEmailAddresses:false,

  logInvitationTokens:false

});
