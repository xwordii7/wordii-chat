export function isRecoveryEligible(account,method) {

  if (!account || !account.localId) {
    return false;
  }

  if (account.disabled === true) {
    return false;
  }

  if (account.deleted === true) {
    return false;
  }

  if (method === "email") {

    return Boolean(
      account.email &&
      account.emailVerified === true
    );

  }

  if (method === "mobile") {

    const providers = account.providerUserInfo || [];

    return Boolean(
      account.phoneNumber &&
      providers.some(provider =>
        provider.providerId === "phone" &&
        provider.phoneNumber === account.phoneNumber
      )
    );

  }

  return false;

}
