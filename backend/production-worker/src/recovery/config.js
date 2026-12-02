export const RECOVERY_CONFIG = Object.freeze({

  enabled: false,

  otpLength: 6,

  expiryMs: 5 * 60 * 1000,

  resendMs: 60 * 1000,

  maxAttempts: 5,

  maxSendsPerHour: 3,

  maxSendsPerDay: 5,

  resetSessionExpiryMs: 5 * 60 * 1000,

  requireVerifiedEmail: true,

  singleUseOTP: true,

  singleUseResetSession: true,

  exposeAccountDetails: false,

  logOTP: false,

  logPassword: false

});
