export const GUARDIAN_ROUTES = Object.freeze({

  enabled:false,

  request:"/auth/guardian/request",

  status:"/auth/guardian/status",

  approve:"/auth/guardian/approve",

  revoke:"/auth/guardian/revoke",

  requireAuthentication:true,

  requireIndependentVerification:true,

  allowAnonymousAccess:false,

  allowClientApproval:false,

  allowSelfApproval:false,

  allowProductionWrites:false,

  maxRequestBytes:4096

});
