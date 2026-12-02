import {
  classifyAge
} from "./age.js";

import {
  enforceAccountPrivacy
} from "./privacy-enforcement.js";

export function buildAccountSafetyContext({
  uid,
  profile,
  privateProfile,
  serverEligibility
}) {

  if(!uid || !profile || !privateProfile) {
    throw new Error("ACCOUNT_UNAVAILABLE");
  }

  const age = classifyAge(privateProfile.dob);

  if(
    profile.suspended === true ||
    profile.disabled === true ||
    profile.deleted === true ||
    ["SUSPENDED","DISABLED","DELETED","BANNED"]
      .includes(String(profile.status || "").toUpperCase()) ||
    privateProfile.disabled === true ||
    privateProfile.deleted === true ||
    privateProfile.suspended === true
  ) {
    throw new Error("ACCOUNT_RESTRICTED");
  }

  const now = Date.now();

  const validUntil =
    serverEligibility?.validUntil;

  const eligible =
    age.group === "adult" &&
    serverEligibility?.adultVerified === true &&
    serverEligibility?.uid === uid &&
    serverEligibility?.allowed === true &&
    Number.isSafeInteger(validUntil) &&
    validUntil > now;

  const safetyExpiry = eligible
    ? Math.min(validUntil,now+60000)
    : 0;

  if(age.group === "underage") {
    throw new Error("AGE_RESTRICTED");
  }

  return {

    uid,

    ageGroup:age.group,

    adultVerified:
      eligible && serverEligibility?.adultVerified === true,

    eligible,

    validUntil:safetyExpiry,

    suspended:false,

    privacy:enforceAccountPrivacy({

      ageGroup:age.group,

      requestedPrivacy:privateProfile.privacy

    })

  };

}
