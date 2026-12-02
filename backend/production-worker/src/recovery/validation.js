export function validateRecoveryEmail(raw) {

  if (typeof raw !== "string") {
    throw new Error("INVALID_REQUEST");
  }

  const email = raw.trim().toLowerCase();

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error("INVALID_EMAIL");
  }

  return email;

}

export function validateRecoveryOTP(raw) {

  return typeof raw === "string" &&
    /^[0-9]{6}$/.test(raw);

}
