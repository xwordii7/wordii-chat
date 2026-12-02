export function getRecoveryErrorMessage(code) {

  const messages = {

    INVALID_OTP:
      "Incorrect or expired verification code.",

    SESSION_EXPIRED:
      "Your recovery session has expired.",

    RATE_LIMITED:
      "Too many requests. Please try again later.",

    RESEND_COOLDOWN:
      "Please wait before requesting another code.",

    RECOVERY_UNAVAILABLE:
      "Account recovery is temporarily unavailable.",

    NETWORK_ERROR:
      "Check your internet connection and try again."

  };

  return messages[code] ||
    "Unable to complete account recovery.";

}
