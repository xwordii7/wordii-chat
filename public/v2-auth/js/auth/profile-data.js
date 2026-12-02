import { LEGAL_CONFIG } from "./legal-config.js";

import {
  validateUsername,
  validateName,
  validateDOB,
  validateGender
} from "./validation.mjs";

export function collectProfile() {
  const $ = id => document.getElementById(id);

  if (!LEGAL_CONFIG.approved) {
    throw new Error("Registration is temporarily unavailable.");
  }

  const birth = validateDOB($("dob").value);

  if (!$("acceptedTerms").checked ||
      !$("acceptedPrivacy").checked) {
    throw new Error(
      "Please review the Terms and Privacy Policy."
    );
  }

  return {
    username: validateUsername($("username").value),
    firstName: validateName($("firstName").value),
    surname: $("surname").value.trim(),
    dob: birth.dob,
    gender: validateGender($("gender").value) || "",
    acceptedTerms: true,
    acceptedPrivacy: true,
    termsVersion: LEGAL_CONFIG.termsVersion,
    privacyVersion: LEGAL_CONFIG.privacyVersion
  };
}
