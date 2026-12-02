export const RECOVERY_LIMITS = Object.freeze({

  otpExpirySeconds:300,

  resendCooldownSeconds:60,

  maxVerificationAttempts:5,

  maxRequestsPerAccountPerHour:3,

  maxRequestsPerAccountPerDay:5,

  maxRequestsPerClientPerHour:10,

  resetAuthorizationExpirySeconds:300,

  maxRequestBodyBytes:4096

});
