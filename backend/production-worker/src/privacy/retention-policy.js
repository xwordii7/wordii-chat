export const RETENTION_POLICY = Object.freeze({

  approved: false,

  otpExpirySeconds: 300,

  storyExpiryHours: 24,

  proposedDeletionGraceDays: 30,

  proposedBackupRetentionDays: 30,

  retainPasswords: false,

  retainPlaintextOTP: false,

  publicDateOfBirth: false,

  publicEmail: false,

  publicPhoneNumber: false,

  requireDeletionAuthorization: true,

  requireRecentAuthentication: true,

  requireConsentWithdrawalSupport: true,

  allowAutomaticProductionDeletion: false

});
