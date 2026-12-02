import { auth } from "./firebase.js";

import {
  ACCOUNT_ACCESS_CONFIG as CONFIG
} from "./account-access-config.js";

export async function verifyServerAccountAccess(user) {

  const denied = {
    allowed:false,
    reason:"SERVER_ELIGIBILITY_PENDING"
  };

  if(
    !CONFIG.enabled ||
    !CONFIG.apiBase ||
    !user ||
    auth.currentUser?.uid !== user.uid
  ) {
    return denied;
  }

  try {

    const url = new URL(
      CONFIG.endpoint,
      CONFIG.apiBase
    );

    if(
      url.origin !==
      "https://wordii-chat-v2-api.xwordii7.workers.dev" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/auth/account-access"
    ) {
      return denied;
    }

    const token = await user.getIdToken(true);

    if(auth.currentUser?.uid !== user.uid) {
      return denied;
    }

    const response = await fetch(url,{

      method:"POST",

      headers:{
        Authorization:"Bearer "+token,
        "Content-Type":"application/json"
      },

      body:"{}",

      cache:"no-store",

      credentials:"omit",

      redirect:"error",

      signal:AbortSignal.timeout(CONFIG.timeout)

    });

    const result = await response.json();

    if (auth.currentUser?.uid !== user.uid) {
      return denied;
    }

    if (!response.ok) {
      return {
        allowed: false,
        reason: response.status === 403
          ? "ACCESS_DENIED"
          : "SERVER_ELIGIBILITY_PENDING"
      };
    }

    if(
      auth.currentUser?.uid !== user.uid ||
      result.uid !== user.uid
    ) {
      return denied;
    }

    if(
      result.allowed === true &&
      result.reason === "ACTIVE"
    ) {
      return {
        allowed:true,
        reason:"ACTIVE"
      };
    }

    const allowedReasons = [

      "LEGACY_ACCOUNT",
      "PROFILE_REQUIRED",
      "CONSENT_REQUIRED",
      "TEEN_CONSENT_REQUIRED",
      "AGE_VERIFICATION_REQUIRED",
      "ACCOUNT_UNAVAILABLE"

    ];

    if(
      result.allowed === false &&
      allowedReasons.includes(result.reason)
    ) {
      return {
        allowed:false,
        reason:result.reason
      };
    }

    return denied;

  } catch {

    return denied;

  }

}
