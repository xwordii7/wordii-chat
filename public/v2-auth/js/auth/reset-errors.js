export function getResetError(error) {

  switch(error?.code) {

    case "auth/expired-action-code":
      return "Your password reset link has expired.";

    case "auth/invalid-action-code":
      return "This reset link is invalid or already used.";

    case "auth/weak-password":
      return "Please choose a stronger password.";

    case "auth/password-does-not-meet-requirements":
      return "Your password does not meet security requirements.";

    case "auth/network-request-failed":
      return "Check your internet connection.";

    case "auth/too-many-requests":
      return "Too many requests. Please try again later.";

    default:
      return "Unable to reset password. Please try again.";

  }

}
