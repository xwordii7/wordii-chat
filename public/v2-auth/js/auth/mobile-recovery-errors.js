export function getMobileRecoveryError(error) {

  switch(error?.code) {

    case "auth/invalid-phone-number":
      return "Enter a valid mobile number.";

    case "auth/invalid-verification-code":
      return "Incorrect verification code.";

    case "auth/code-expired":
      return "Verification code expired.";

    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";

    case "auth/quota-exceeded":
      return "SMS service is temporarily unavailable.";

    case "auth/captcha-check-failed":
      return "Security verification failed. Try again.";

    case "auth/network-request-failed":
      return "Check your internet connection.";

    default:
      return "Mobile recovery is currently unavailable.";

  }

}
