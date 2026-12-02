export const PROTECTED_CONFIG = Object.freeze({

  requireAuthentication:true,

  requireVerifiedEmail:true,

  requireServerEligibility:true,

  allowOfflineAccess:false,

  loginPage:"../auth/login.html",

  profilePage:"../auth/complete-profile.html",

  recheckInterval:60000

});
