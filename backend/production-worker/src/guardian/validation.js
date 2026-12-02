export function validateGuardianRequest(
  body,account
) {

  if(!body || !account?.uid) {
    throw new Error("INVALID_REQUEST");
  }

  if(account.emailVerified !== true) {
    throw new Error("VERIFICATION_REQUIRED");
  }

  const email = String(
    body.guardianEmail || ""
  ).trim().toLowerCase();

  if(
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error("INVALID_EMAIL");
  }

  if(
    email === String(
      account.email || ""
    ).trim().toLowerCase()
  ) {
    throw new Error("INDEPENDENT_GUARDIAN_REQUIRED");
  }

  return {
    guardianEmail:email
  };

}
