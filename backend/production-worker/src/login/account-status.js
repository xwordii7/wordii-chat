import {
  classifyAccount
} from "./account-type.js";

export async function readAccountStatus(
  database,uid,legalPolicy
) {

  if(!uid) {
    return {
      allowed:false,
      reason:"LOGIN_REQUIRED"
    };
  }

  const profile = await database.readDocument(
    "users",uid
  );

  const privateProfile = await database.readDocument(
    "privateProfiles",uid
  );

  const type = classifyAccount(
    profile,privateProfile
  );

  const reasons = {

    NEW_ACCOUNT:"PROFILE_REQUIRED",

    RESTRICTED_ACCOUNT:"ACCOUNT_UNAVAILABLE",

    LEGACY_ACCOUNT:"LEGACY_ACCOUNT",

    CONSENT_REQUIRED:"CONSENT_REQUIRED",

    TEEN_CONSENT_REQUIRED:
      "TEEN_CONSENT_REQUIRED",

    AGE_VERIFICATION_REQUIRED:
      "AGE_VERIFICATION_REQUIRED"

  };

  if(type === "V2_ACCOUNT") {

    if (
      legalPolicy?.approved !== true ||
      legalPolicy?.configured !== true ||
      !legalPolicy.termsVersion ||
      !legalPolicy.privacyVersion ||
      privateProfile.termsVersion !== legalPolicy.termsVersion ||
      privateProfile.privacyVersion !== legalPolicy.privacyVersion ||
      !Number.isFinite(Date.parse(privateProfile.legalAcceptedAt)) ||
      Date.parse(privateProfile.legalAcceptedAt) <= 0 ||
      Date.parse(privateProfile.legalAcceptedAt) > Date.now()
    ) {
      return {
        allowed:false,
        reason:"CONSENT_REQUIRED"
      };
    }

    return {
      allowed:false,
      reason:"AGE_VERIFICATION_REQUIRED"
    };

  }

  return {

    allowed:false,

    reason:reasons[type] ||
      "ACCOUNT_UNAVAILABLE"

  };

}
