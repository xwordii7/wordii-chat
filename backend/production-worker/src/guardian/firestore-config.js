export const GUARDIAN_FIRESTORE = Object.freeze({

  enabled:false,

  collection:"guardianConsents",

  invitationCollection:"guardianInvitations",

  auditCollection:"guardianConsentAudit",

  requireTransaction:true,

  requireServerAuthentication:true,

  allowClientAccess:false,

  allowPublicAccess:false,

  allowProductionWrites:false

});
