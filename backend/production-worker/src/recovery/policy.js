export const RECOVERY_POLICY = Object.freeze({

  enabled: false,

  emailOTPEnabled: false,

  mobileOTPEnabled: false,

  requireVerifiedEmail: true,

  requireVerifiedPhone: true,

  rejectDisabledAccounts: true,

  rejectDeletedAccounts: true,

  preserveMFA: true,

  exposeAccountDetails: false,

  requireSecureResetAuthorization: true

});
