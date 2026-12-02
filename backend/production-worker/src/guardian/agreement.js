import {
  getLegalPolicy,
  validateLegalAcceptance
} from "./legal-policy.js";

export const CONSENT_AGREEMENT = Object.freeze({

  enabled:false,

  termsVersion:null,

  privacyVersion:null,

  termsURL:null,

  privacyURL:null,

  requireExplicitAcceptance:true,

  requireVerifiedGuardian:true,

  requireConsentTimestamp:true,

  allowPrecheckedConsent:false,

  allowForcedConsent:false,

  allowConsentWithdrawal:true

});

export function validateConsentAgreement(body) {

  if(!CONSENT_AGREEMENT.enabled) {
    throw new Error("AGREEMENT_UNAVAILABLE");
  }

  if(
    !CONSENT_AGREEMENT.termsVersion ||
    !CONSENT_AGREEMENT.privacyVersion ||
    !CONSENT_AGREEMENT.termsURL ||
    !CONSENT_AGREEMENT.privacyURL
  ) {
    throw new Error("LEGAL_DOCUMENTS_REQUIRED");
  }

  if(
    body?.acceptedTerms !== true ||
    body?.acceptedPrivacy !== true ||
    body?.consentGranted !== true
  ) {
    throw new Error("CONSENT_REQUIRED");
  }

  if(
    body.termsVersion !==
      CONSENT_AGREEMENT.termsVersion ||
    body.privacyVersion !==
      CONSENT_AGREEMENT.privacyVersion
  ) {
    throw new Error("AGREEMENT_VERSION_MISMATCH");
  }

  return {

    acceptedTerms:true,

    acceptedPrivacy:true,

    consentGranted:true,

    termsVersion:CONSENT_AGREEMENT.termsVersion,

    privacyVersion:CONSENT_AGREEMENT.privacyVersion,

    acceptedAt:Date.now()

  };

}


export function getConsentReadiness(env) {
  const legal = getLegalPolicy(env);

  return Object.freeze({
    legalConfigured: legal.configured,
    termsVersion: legal.termsVersion,
    privacyVersion: legal.privacyVersion,
    termsURL: legal.termsURL,
    privacyURL: legal.privacyURL,
    approvalEnabled: false
  });
}

export function validateVersionedAgreement(body, env) {
  return validateLegalAcceptance(body, env);
}
