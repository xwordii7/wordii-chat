export const MIGRATION_CONFIG = Object.freeze({

  enabled:false,

  apiBase:"https://wordii-chat-v2-api.xwordii7.workers.dev",

  endpoint:"/auth/profile/complete",

  timeout:15000,

  requireAuthentication:true,

  requireVerifiedEmail:true,

  requireRecentLogin:true,

  requireTermsConsent:true,

  requirePrivacyConsent:true,

  requireAgeEligibility:true,

  preserveExistingAccount:true

});
