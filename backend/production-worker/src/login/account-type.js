export function classifyAccount(
  profile,privateProfile
) {

  if(!profile) {
    return "NEW_ACCOUNT";
  }

  if(
    profile.suspended === true ||
    profile.disabled === true ||
    profile.deleted === true ||
    ["SUSPENDED", "DISABLED", "DELETED", "BANNED"]
      .includes(String(profile.status || "").toUpperCase())
  ) {
    return "RESTRICTED_ACCOUNT";
  }

  if (
    privateProfile?.suspended === true ||
    privateProfile?.disabled === true ||
    privateProfile?.deleted === true
  ) {
    return "RESTRICTED_ACCOUNT";
  }

  if(!privateProfile) {
    return "LEGACY_ACCOUNT";
  }

  if(
    privateProfile.acceptedTerms !== true ||
    privateProfile.acceptedPrivacy !== true
  ) {
    return "CONSENT_REQUIRED";
  }

  if(privateProfile.ageGroup === "teen") {
    return "TEEN_CONSENT_REQUIRED";
  }

  if(privateProfile.ageGroup !== "adult") {
    return "AGE_VERIFICATION_REQUIRED";
  }

  const dob = privateProfile.dob;

  if (typeof dob !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return "AGE_VERIFICATION_REQUIRED";
  }

  const birth = new Date(dob + "T00:00:00Z");
  const now = new Date();

  if (!Number.isFinite(birth.getTime()) ||
      birth.toISOString().slice(0,10) !== dob ||
      birth > now) {
    return "AGE_VERIFICATION_REQUIRED";
  }

  let age = now.getUTCFullYear() -
    birth.getUTCFullYear();

  if (
    now.getUTCMonth() < birth.getUTCMonth() ||
    (now.getUTCMonth() === birth.getUTCMonth() &&
     now.getUTCDate() < birth.getUTCDate())
  ) age--;

  if (age < 13 || age > 120) {
    return "AGE_VERIFICATION_REQUIRED";
  }

  if (age < 18) {
    return "TEEN_CONSENT_REQUIRED";
  }

  return "V2_ACCOUNT";

}
