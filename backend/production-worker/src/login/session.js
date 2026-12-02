export function createSessionAuthorizer({
  readUser,
  readAuthAccount,
  checkAccountEligibility
}) {
  return async function authorizeSession({
    uid,
    identity
  }) {

    if (!uid ||
        identity?.uid !== uid ||
        identity.email_verified !== true) {
      return false;
    }

    const profile = await readUser(uid);
    const account = await readAuthAccount(uid);

    if (!profile || !account) {
      return false;
    }

    if (
      profile.suspended === true ||
      profile.disabled === true ||
      profile.deleted === true ||
      account.deleted === true ||
      account.mfaInfo?.length ||
      account.disabled === true ||
      account.localId !== uid ||
      account.emailVerified !== true
    ) {
      return false;
    }

    if (
      identity.firebase?.sign_in_provider
        !== "password"
    ) {
      return false;
    }

    const eligible =
      await checkAccountEligibility(uid);

    return eligible === true;
  };
}
