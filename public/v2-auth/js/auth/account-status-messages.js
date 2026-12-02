export function getAccountStatusMessage(reason) {

  const messages = {
    INITIALIZATION_FAILED:
      "Unable to initialize Wordii Chat. Please log in again.",

    SESSION_CHANGED:
      "Your session has changed. Please log in again.",

    ACCESS_DENIED:
      "Account access could not be verified.",



    ACTIVE:
      "Login successful.",

    LEGACY_ACCOUNT:
      "Complete your existing profile to continue.",

    PROFILE_REQUIRED:
      "Account profile activation is required.",

    EMAIL_VERIFICATION_REQUIRED:
      "Please verify your registered email.",

    CONSENT_REQUIRED:
      "Additional consent verification is required.",

    TEEN_CONSENT_REQUIRED:
      "Guardian verification is currently unavailable. Account activation is paused.",

    ACCOUNT_UNAVAILABLE:
      "Your account is currently unavailable.",

    LOGIN_REQUIRED:
      "Please log in to continue.",

    SERVER_ELIGIBILITY_PENDING:
      "Account activation is temporarily unavailable. Please try again later."

  };

  return PUBLIC_VERIFICATION_MESSAGES[reason] ||
    messages[reason] ||
    "Unable to verify account access.";

}


export const PUBLIC_VERIFICATION_MESSAGES = Object.freeze({
  AGE_VERIFICATION_REQUIRED:
    "Your account is awaiting verification.",
  TEEN_CONSENT_REQUIRED:
    "Parent or guardian approval is required before activation.",
  SERVER_ELIGIBILITY_PENDING:
    "Account activation is currently unavailable. Please try again later."
});
