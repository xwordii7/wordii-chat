export const RECOVERY_CLIENT_POLICY = Object.freeze({

  maxRequestsPerHour:10,

  maxRequestsPerDay:30,

  maxVerificationRequestsPerHour:30,

  requireTrustedClientIP:true,

  rejectMissingClientIP:true,

  logClientIP:false,

  failClosed:true

});
