export function navigateAccountStatus(result) {

  if (
    result?.allowed === false &&
    result.reason === "PROFILE_REQUIRED"
  ) {
    location.replace("./register.html");
    return true;
  }


  if (
    result?.allowed === false &&
    result.reason === "AGE_VERIFICATION_REQUIRED"
  ) {
    window.location.replace("../home/basic.html");
    return true;
  }


  if (
    result?.allowed === false &&
    [
      "SERVER_ELIGIBILITY_PENDING",
      "CONSENT_REQUIRED"
    ].includes(result.reason)
  ) {
    window.location.replace(
      "../home/basic.html"
    );
    return true;
  }

if(!result || typeof result !== "object") {
    return false;
  }

  if(
    result.allowed === true &&
    result.reason === "ACTIVE"
  ) {

    window.location.replace(
      "../home/index.html"
    );

    return true;

  }

  if(
    result.allowed === false &&
    result.reason === "LEGACY_ACCOUNT"
  ) {

    window.location.replace(
      "./complete-profile.html"
    );

    return true;

  }


  if (
    result.allowed === false &&
    result.reason === "TEEN_CONSENT_REQUIRED"
  ) {
    window.location.replace(
      "./guardian-consent.html"
    );
    return true;
  }

  return false;

}
