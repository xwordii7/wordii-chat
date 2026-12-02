export function handleProtectedNavigation(result) {

  if(result?.allowed === true) {
    return true;
  }

  switch(result?.reason) {

    case "LOGIN_REQUIRED":

    case "SESSION_CHANGED":

    case "EMAIL_VERIFICATION_REQUIRED":

      location.replace("../auth/login.html");
      break;

    case "PROFILE_REQUIRED":
      location.replace("../auth/register.html");
      break;

    case "TEEN_CONSENT_REQUIRED":
      location.replace("../auth/guardian-consent.html");
      break;

    case "LEGACY_ACCOUNT":

      location.replace(
        "../auth/complete-profile.html"
      );
      break;

    default:

      return false;

  }

  return false;

}
