import {
  createTeenPrivacyDefaults
} from "./teen-privacy.js";

export function enforceAccountPrivacy({
  ageGroup,
  requestedPrivacy
}) {

  if(!["teen","adult"].includes(ageGroup)) {

    throw new Error("AGE_VERIFICATION_REQUIRED");

  }

  if(ageGroup === "teen") {

    return createTeenPrivacyDefaults();

  }

  const allowedKeys = Object.keys(
    createTeenPrivacyDefaults()
  );

  const privacy = createTeenPrivacyDefaults();

  for(const key of allowedKeys) {

    if(typeof requestedPrivacy?.[key] === "boolean") {

      privacy[key] = requestedPrivacy[key];

    }

  }

  privacy.showDOB = false;

  privacy.showLocation = false;

  return privacy;

}
