import { auth,authReady } from "./firebase.js";

import {
  maskPhoneNumber
} from "./phone-validation.js";

export async function getLinkedPhoneStatus() {

  await authReady;
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    return {
      signedIn:false,
      linked:false
    };
  }

  await user.reload();

  if (auth.currentUser?.uid !== user.uid) {
    throw new Error("SESSION_CHANGED");
  }

  const phoneProvider = user.providerData.find(
    provider => provider.providerId === "phone"
  );

  const linked = Boolean(
    phoneProvider && user.phoneNumber
  );

  return {
    signedIn:true,
    linked,
    verified:linked,
    maskedNumber:linked
      ? maskPhoneNumber(user.phoneNumber)
      : "Not linked"
  };

}
