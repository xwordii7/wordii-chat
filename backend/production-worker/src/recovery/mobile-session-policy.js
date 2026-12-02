export const MOBILE_SESSION_POLICY = Object.freeze({

  enabled:false,

  maxAuthenticationAgeSeconds:300,

  requireVerifiedFirebaseToken:true,

  requireMatchingAccountUID:true,

  requireLinkedPhone:true,

  requirePhoneProvider:true,

  preserveMFA:true,

  requireSingleUseSession:true,

  allowCustomTokenBypass:false

});
