import {
  SAFETY_POLICY
} from "./policy.js";

export function classifyAge(dob) {

  if(
    typeof dob !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dob)
  ) {
    throw new Error("INVALID_DOB");
  }

  const birth = new Date(
    dob+"T00:00:00Z"
  );

  const now = new Date();

  if(
    !Number.isFinite(birth.getTime()) ||
    birth.toISOString().slice(0,10) !== dob ||
    birth > now
  ) {
    throw new Error("INVALID_DOB");
  }

  let age =
    now.getUTCFullYear() -
    birth.getUTCFullYear();

  if(
    now.getUTCMonth() < birth.getUTCMonth() ||
    (
      now.getUTCMonth() === birth.getUTCMonth() &&
      now.getUTCDate() < birth.getUTCDate()
    )
  ) {
    age--;
  }

  if(age > 120) {
    throw new Error("INVALID_DOB");
  }

  if(age < SAFETY_POLICY.minimumAge) {

    return {
      eligible:false,
      group:"underage",
      consentRequired:false
    };

  }

  if(age < SAFETY_POLICY.adultAge) {

    return {
      eligible:false,
      group:"teen",
      consentRequired:true
    };

  }

  return {
    eligible:true,
    group:"adult",
    consentRequired:false
  };

}
