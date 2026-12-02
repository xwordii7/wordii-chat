export const ACCOUNT_ACCESS_CONFIG = Object.freeze({
  enabled:true,
  apiBase:"https://wordii-chat-v2-api.xwordii7.workers.dev",
  endpoint:"/auth/account-access",
  timeout:15000,
  requireVerifiedEmail:true,
  requireActiveProfile:true,
  requireServerEligibility:true
});
