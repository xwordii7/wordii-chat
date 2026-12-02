import {
  MOBILE_SESSION_POLICY as POLICY
} from "./mobile-session-policy.js";

export function validateMobileSession(
  identity,account,expectedUID
) {

  if(!POLICY.enabled) {
    return false;
  }

  if(
    !identity?.uid ||
    !expectedUID ||
    identity.uid !== expectedUID ||
    account?.localId !== expectedUID
  ) {
    return false;
  }

  if(
    account.disabled ||
    account.deleted ||
    account.mfaInfo?.length
  ) {
    return false;
  }

  const now = Math.floor(Date.now()/1000);

  if(
    !Number.isFinite(identity.authTime) ||
    identity.authTime > now ||
    now - identity.authTime >
      POLICY.maxAuthenticationAgeSeconds
  ) {
    return false;
  }

  if(
    identity.signInProvider !== "phone" ||
    !identity.phoneNumber ||
    identity.phoneNumber !== account.phoneNumber
  ) {
    return false;
  }

  return account.providerUserInfo?.some(
    provider =>
      provider.providerId === "phone" &&
      provider.phoneNumber === account.phoneNumber
  ) === true;

}
