export const MOBILE_RECOVERY_POLICY = Object.freeze({

  enabled:false,

  requireExistingAccount:true,

  requireLinkedPhone:true,

  requireMatchingUID:true,

  requireRecentAuthentication:true,

  preserveMFA:true,

  rejectSuspendedAccounts:true,

  allowNewAccountCreation:false,

  allowDirectAdminPasswordReset:false,

  testAccountOnly:true

});
