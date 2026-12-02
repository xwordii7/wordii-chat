export const CONSENT_STORAGE = Object.freeze({

  collection:"guardianConsents",

  clientRead:false,

  clientWrite:false,

  serverRead:true,

  serverWrite:true,

  requireAtomicUpdates:true,

  allowDuplicateActiveRequests:false,

  exposeGuardianEmail:false,

  exposeGuardianUid:false,

  storeIdentityDocuments:false,

  deleteExpiredInvitations:true,

  retainOnlyNecessaryRecords:true,

  retentionPolicyConfigured:false

});
