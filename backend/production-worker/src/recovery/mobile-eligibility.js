export function isMobileRecoveryEligible(
  account,phone
) {

  if (
    !account?.localId ||
    account.disabled ||
    account.deleted
  ) {
    return false;
  }

  if (
    typeof phone !== "string" ||
    !/^\+[1-9][0-9]{7,14}$/.test(phone)
  ) {
    return false;
  }

  if(account.phoneNumber !== phone) {
    return false;
  }

  const linked = account.providerUserInfo?.some(
    provider =>
      provider.providerId === "phone" &&
      provider.phoneNumber === phone
  );

  if(!linked) {
    return false;
  }

  if(account.mfaInfo?.length) {
    return false;
  }

  return true;

}
