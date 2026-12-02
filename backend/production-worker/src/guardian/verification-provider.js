export const VERIFICATION_PROVIDER = Object.freeze({

  enabled:false,

  provider:null,

  requireAdultVerification:true,

  requireRelationshipVerification:true,

  requireExplicitConsent:true,

  requireServerVerifiedResult:true,

  allowSelfDeclaration:false,

  allowEmailOnlyVerification:false,

  allowClientProvidedApproval:false,

  collectIdentityDocuments:false

});

export async function verifyGuardianIdentity() {

  return {

    verified:false,

    adultVerified:false,

    relationshipVerified:false,

    consentVerified:false,

    code:"VERIFICATION_PROVIDER_UNAVAILABLE"

  };

}
