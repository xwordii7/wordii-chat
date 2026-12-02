export const ACCOUNT_PROTECTION = Object.freeze({
  liveEnabled:false,

  loginAlerts:true,
  recentSessions:true,
  remoteSessionRevocation:false,

  requireReauthenticationFor:[
    "change_password",
    "change_email",
    "delete_account"
  ],

  storePasswordsLocally:false,
  storeOtpLocally:false,
  exposeSessionTokens:false
});
