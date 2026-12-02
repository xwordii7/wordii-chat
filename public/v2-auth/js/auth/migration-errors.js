export function getMigrationError(error) {

  const messages = {

    MIGRATION_UNAVAILABLE:
      "Profile completion is not available yet.",

    AUTHENTICATION_REQUIRED:
      "Please log in to your existing account.",

    VERIFICATION_REQUIRED:
      "Please verify your registered email.",

    RECENT_LOGIN_REQUIRED:
      "Please log in again to continue.",

    SESSION_CHANGED:
      "Your session has changed. Please log in again.",

    CONSENT_REQUIRED:
      "Additional consent verification is required.",

    INVALID_REQUEST:
      "Please check your profile information.",

    MIGRATION_FAILED:
      "Unable to complete your profile."

  };

  return messages[error?.message] ||
    "Something went wrong. Please try again later.";

}
