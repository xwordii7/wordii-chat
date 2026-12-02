export function getLegalPolicy(env) {
  const termsVersion = env.TERMS_VERSION;
  const privacyVersion = env.PRIVACY_VERSION;
  const termsURL = env.TERMS_URL;
  const privacyURL = env.PRIVACY_URL;

  function validURL(value) {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }

  const configured = Boolean(
    termsVersion &&
    privacyVersion &&
    validURL(termsURL) &&
    validURL(privacyURL)
  );

  return Object.freeze({
    configured,
    termsVersion: termsVersion || null,
    privacyVersion: privacyVersion || null,
    termsURL: termsURL || null,
    privacyURL: privacyURL || null,
    requireExplicitConsent: true,
    allowWithdrawal: true
  });
}

export function validateLegalAcceptance(body, env) {
  const policy = getLegalPolicy(env);

  if (!policy.configured ||
      env.LEGAL_DOCUMENTS_APPROVED !== "true") {
    throw new Error("LEGAL_POLICY_UNAVAILABLE");
  }

  if (
    body?.acceptedTerms !== true ||
    body?.acceptedPrivacy !== true ||
    body?.consentGranted !== true
  ) {
    throw new Error("CONSENT_REQUIRED");
  }

  if (
    body.termsVersion !== policy.termsVersion ||
    body.privacyVersion !== policy.privacyVersion
  ) {
    throw new Error("POLICY_VERSION_MISMATCH");
  }

  return Object.freeze({
    acceptedTerms: true,
    acceptedPrivacy: true,
    consentGranted: true,
    termsVersion: policy.termsVersion,
    privacyVersion: policy.privacyVersion,
    acceptedAt: Date.now()
  });
}
