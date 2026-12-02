export function getLoginErrorMessage(error) {

  const code = error?.code || "";

  const messages = {

    "auth/invalid-credential":
      "Incorrect username, Gmail or password.",

    "auth/wrong-password":
      "Incorrect username, Gmail or password.",

    "auth/user-not-found":
      "Incorrect username, Gmail or password.",

    "auth/too-many-requests":
      "Too many login attempts. Try again later.",

    "auth/network-request-failed":
      "Check your internet connection.",

    "auth/user-disabled":
      "Unable to sign in. Contact support.",

    "auth/multi-factor-auth-required":
      "Additional account verification is required."
  };

  if (messages[code]) {
    return messages[code];
  }

  if (error?.name === "AbortError") {
    return "Connection timed out. Try again.";
  }

  if (error?.message?.includes(
    "not connected yet"
  )) {
    return "Username login is coming soon. Use Gmail for now.";
  }

  return "Unable to sign in. Please try again.";
}
