export const LOGIN_SECURITY = Object.freeze({
  maxUsernameAttempts: 5,
  maxClientAttempts: 20,
  attemptWindowSeconds: 900,
  requireVerifiedEmail: true,
  rejectSuspendedAccounts: true,
  rejectDisabledAccounts: true,
  requireAccountEligibility: true,
  logPasswords: false,
  exposeRegisteredEmail: false
});
