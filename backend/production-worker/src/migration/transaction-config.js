export const MIGRATION_TRANSACTION = Object.freeze({

  enabled:false,

  requireAtomicTransaction:true,

  requireExistingUserDocument:true,

  requireCurrentAccountEligibility:true,

  requireMissingPrivateProfile:true,

  createPrivateProfileOnly:true,

  updatePublicProfile:false,

  updateUsername:false,

  deleteExistingDocuments:false,

  preserveExistingMessages:true,

  preserveExistingFollowers:true,

  requireConsentVerification:true,

  logPersonalInformation:false

});
