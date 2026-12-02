import { auth,authReady } from "./firebase.js";

import {
  RecaptchaVerifier,
  PhoneAuthProvider,
  linkWithCredential,
  EmailAuthProvider,
  reauthenticateWithCredential
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  PHONE_CONFIG
} from "./phone-config.js";

import {
  normalizePhoneNumber
} from "./phone-validation.js";

export async function beginPhoneLinking(
  rawPhone,currentPassword,container
) {

  if (!PHONE_CONFIG.linkingEnabled) {
    throw new Error("PHONE_LINKING_DISABLED");
  }

  await authReady;
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user || !user.email || !user.emailVerified) {
    throw new Error("VERIFIED_LOGIN_REQUIRED");
  }

  const credential = EmailAuthProvider.credential(
    user.email,currentPassword
  );

  await reauthenticateWithCredential(
    user,credential
  );

  const phone = normalizePhoneNumber(rawPhone);

  const verifier = new RecaptchaVerifier(
    auth,container,{size:"normal"}
  );

  let verificationId;

  try {

    const provider = new PhoneAuthProvider(auth);

    verificationId = await provider.verifyPhoneNumber(
      phone,verifier
    );

  } finally {

    verifier.clear();

  }

  const uid = user.uid;
  const expiresAt = Date.now() + 300000;

  return {

    async confirm(code) {

      if (
        auth.currentUser?.uid !== uid ||
        Date.now() >= expiresAt ||
        !verificationId
      ) {
        throw new Error("SESSION_EXPIRED");
      }

      if (!/^[0-9]{6}$/.test(code)) {
        throw new Error("INVALID_OTP");
      }

      const phoneCredential =
        PhoneAuthProvider.credential(
          verificationId,code
        );

      await linkWithCredential(
        auth.currentUser,phoneCredential
      );

      verificationId = null;

      return {ok:true};

    }

  };

}
