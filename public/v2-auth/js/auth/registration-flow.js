import { AUTH_CONFIG } from "./config.js";
import { createPendingAccount } from "./account.js";

import {
  sendOTP,
  verifyOTP,
  completeRegistration
} from "./api.js";

import {
  startResendCountdown
} from "./otp-ui.js";

import { auth } from "./firebase.js";
import {
  verifyServerAccountAccess
} from "./account-access-api.js";

let busy = false;

async function exclusive(action) {
  if (busy) {
    throw new Error("Please wait.");
  }

  busy = true;

  try {
    return await action();
  } finally {
    busy = false;
  }
}

export function beginRegistration(email, password) {
  return exclusive(async () => {
    if (!AUTH_CONFIG.registrationEnabled) {
      throw new Error("Registration is temporarily unavailable.");
    }

    const user = await createPendingAccount(email, password);
    const uid = user.uid;

    let result;

    try {
      result = await sendOTP(uid);
    } catch {
      if (auth.currentUser?.uid !== uid) {
        throw new Error("Session changed.");
      }

      return {
        uid,
        verified: false,
        deliveryFailed: true
      };
    }

    if (auth.currentUser?.uid !== uid) {
      throw new Error("Session changed.");
    }

    if (!result.verified) {
      startResendCountdown(
        result.resendAfter || 30
      );
    }

    return { ...result, uid };
  });
}

export function resendRegistrationOTP(expectedUid) {
  return exclusive(async () => {
    if (!AUTH_CONFIG.registrationEnabled) {
      throw new Error("Registration is currently unavailable.");
    }

    if (!expectedUid ||
        auth.currentUser?.uid !== expectedUid) {
      throw new Error("Session changed.");
    }

    const result = await sendOTP(expectedUid);

    if (!result.verified) {
      startResendCountdown(
        result.resendAfter || 30
      );
    }

    return result;
  });
}

export function finishRegistration(otp, profile, expectedUid) {
  return exclusive(async () => {
    if (!AUTH_CONFIG.registrationEnabled) {
      throw new Error("Account activation is currently unavailable.");
    }

    if (!expectedUid ||
        auth.currentUser?.uid !== expectedUid) {
      throw new Error("Session expired.");
    }

    if (
      profile.acceptedTerms !== true ||
      profile.acceptedPrivacy !== true
    ) {
      throw new Error("Consent required.");
    }

    const user = auth.currentUser;
    const uid = user.uid;

    await user.reload();

    if (auth.currentUser?.uid !== uid) {
      throw new Error("Session changed.");
    }

    if (!user.emailVerified) {
      await verifyOTP(otp, uid);
    }

    await user.reload();

    if (
      auth.currentUser?.uid !== uid ||
      !user.emailVerified
    ) {
      throw new Error("Verified email required.");
    }

    await user.getIdToken(true);

    const access = await verifyServerAccountAccess(user);

    if (auth.currentUser?.uid !== uid) {
      throw new Error("Session changed.");
    }

    if (access.allowed === true &&
        access.reason === "ACTIVE") {
      return {
        ok: true,
        alreadyActivated: true
      };
    }

    if (access.reason !== "PROFILE_REQUIRED") {
      throw new Error(
        "Account activation is currently unavailable."
      );
    }

    try {
      return await completeRegistration(profile, uid);
    } catch (error) {
      if (auth.currentUser?.uid !== uid) {
        throw new Error("Session changed.");
      }

      const confirmed =
        await verifyServerAccountAccess(user);

      if (
        auth.currentUser?.uid === uid &&
        confirmed.allowed === true &&
        confirmed.reason === "ACTIVE"
      ) {
        return {
          ok: true,
          alreadyActivated: true
        };
      }

      throw error;
    }
  });
}


export async function resumeRegistration() {
  return exclusive(async () => {
    if (!AUTH_CONFIG.registrationEnabled) {
      throw new Error("Registration unavailable.");
    }

    await auth.authStateReady();

    const user = auth.currentUser;

    if (!user) {
      throw new Error("Please log in again.");
    }

    const uid = user.uid;

    await user.reload();

    if (auth.currentUser?.uid !== uid) {
      throw new Error("Session changed.");
    }

    if (user.emailVerified) {
      return {
        verified: true,
        requiresProfileActivation: true
      };
    }

    const result = await sendOTP(uid);

    if (auth.currentUser?.uid !== uid) {
      throw new Error("Session changed.");
    }

    if (!result.verified) {
      startResendCountdown(
        result.resendAfter || 30
      );
    }

    return result;
  });
}
