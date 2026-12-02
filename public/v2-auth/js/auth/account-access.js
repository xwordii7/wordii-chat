import {
  verifyServerAccountAccess
} from "./account-access-api.js";

import { auth } from "./firebase.js";

export async function checkAccountAccess(user) {

  const deny = reason => ({
    allowed:false,
    reason
  });

  if (!user || auth.currentUser?.uid !== user.uid) {
    return deny("LOGIN_REQUIRED");
  }

  const uid = user.uid;

  try {
    await user.reload();

    if(auth.currentUser?.uid !== uid) {
      return deny("SESSION_CHANGED");
    }

    if(!user.emailVerified) {
      return deny("EMAIL_VERIFICATION_REQUIRED");
    }

    const result = await verifyServerAccountAccess(user);

    if(auth.currentUser?.uid !== uid) {
      return deny("SESSION_CHANGED");
    }

    if (
      result?.allowed !== true ||
      result?.reason !== "ACTIVE"
    ) {
      const reasons = new Set([
        "PROFILE_REQUIRED",
        "LEGACY_ACCOUNT",
        "CONSENT_REQUIRED",
        "TEEN_CONSENT_REQUIRED",
    "AGE_VERIFICATION_REQUIRED",
        "ACCOUNT_UNAVAILABLE",
        "ACCESS_DENIED",
        "SESSION_CHANGED",
        "LOGIN_REQUIRED",
        "EMAIL_VERIFICATION_REQUIRED",
        "SERVER_ELIGIBILITY_PENDING"
      ]);

      return deny(
        reasons.has(result?.reason)
          ? result.reason
          : "ACCOUNT_UNAVAILABLE"
      );
    }

    return {
      allowed: true,
      reason: "ACTIVE"
    };

  } catch {
    return deny("SERVER_ELIGIBILITY_PENDING");
  }
}
