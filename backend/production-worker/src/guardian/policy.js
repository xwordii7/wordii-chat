export const GUARDIAN_POLICY = Object.freeze({

  enabled:false,

  minimumGuardianAge:18,

  requireIndependentVerification:true,

  requireGuardianRelationshipVerification:true,

  requireAuthenticatedGuardian:true,

  allowSelfApproval:false,

  allowEmailOnlyApproval:false,

  allowClientSideApproval:false,

  allowAutomaticApproval:false,

  allowRevocation:true,

  storeIdentityDocuments:false,

  requestExpiryHours:24,

  requireCurrentPrivacyPolicy:true,

  requireCurrentTerms:true

});
