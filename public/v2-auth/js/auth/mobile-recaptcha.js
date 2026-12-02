import {
  RecaptchaVerifier
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  auth,
  authReady
} from "./firebase.js";

import {
  MOBILE_RECOVERY
} from "./mobile-recovery-config.js";

let verifier = null;

export async function createMobileRecaptcha(container) {

  if(!MOBILE_RECOVERY.enabled) {
    throw new Error("MOBILE_RECOVERY_DISABLED");
  }

  await authReady;

  clearMobileRecaptcha();

  verifier = new RecaptchaVerifier(
    auth,
    container,
    {
      size:"normal"
    }
  );

  try {
    await verifier.render();
    return verifier;
  } catch(error) {
    clearMobileRecaptcha();
    throw error;
  }

}

export function clearMobileRecaptcha() {

  if(verifier) {
    verifier.clear();
    verifier = null;
  }

}
