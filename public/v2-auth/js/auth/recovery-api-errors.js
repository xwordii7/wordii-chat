export function recoveryAPIError(status) {

  switch(status) {

    case 400:
      return "Invalid or expired verification code.";

    case 429:
      return "Too many attempts. Please try again later.";

    case 503:
      return "Recovery service is currently unavailable.";

    default:
      return "Unable to complete recovery. Please try again.";

  }

}
