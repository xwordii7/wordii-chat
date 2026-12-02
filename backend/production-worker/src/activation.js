import { normalizeUsername } from "./registration.js";

export function validateActivation(body) {

  if (!body || typeof body !== "object" ||
      Array.isArray(body)) {
    throw new Error("Invalid registration data");
  }

  for (const field of ["username","firstName","dob"]) {
    if (typeof body[field] !== "string") {
      throw new Error("Invalid registration field");
    }
  }

  for (const field of ["surname","gender"]) {
    if (body[field] != null &&
        typeof body[field] !== "string") {
      throw new Error("Invalid registration field");
    }
  }
  const username = normalizeUsername(body.username);

  const firstName = String(body.firstName || "").trim();
  const surname = String(body.surname || "").trim();
  const dob = String(body.dob || "");
  const gender = String(body.gender || "");

  if (!firstName || firstName.length > 40) {
    throw new Error("Invalid first name");
  }

  if (surname.length > 40) {
    throw new Error("Invalid surname");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    throw new Error("Invalid date of birth");
  }

  const birth = new Date(dob + "T00:00:00Z");
  const now = new Date();

  if (
    !Number.isFinite(birth.getTime()) ||
    birth.toISOString().slice(0, 10) !== dob ||
    birth > now
  ) {
    throw new Error("Invalid date of birth");
  }

  let age = now.getUTCFullYear() -
    birth.getUTCFullYear();

  if (
    now.getUTCMonth() < birth.getUTCMonth() ||
    (
      now.getUTCMonth() === birth.getUTCMonth() &&
      now.getUTCDate() < birth.getUTCDate()
    )
  ) age--;

  if (age < 13 || age > 120) {
    throw new Error("Age eligibility not met");
  }

  if (!["", "male", "female", "other"].includes(gender)) {
    throw new Error("Invalid gender");
  }

  if (body.acceptedTerms !== true ||
      body.acceptedPrivacy !== true) {
    throw new Error("Consent required");
  }

  return {
    username,
    firstName,
    surname,
    dob,
    gender: gender || null,
    ageGroup: age < 18 ? "teen" : "adult"
  };
}

export function privacyDefaults() {
  return {
    isPublic: false,
    showOnline: false,
    allowUnknownMessages: false,
    allowUnknownCalls: false,
    showDOB: false,
    showGender: false,
    showLastSeen: false,
    showTyping: false,
    readReceipts: false,
    allowContactRequests: false,
    allowFollowRequests: false,
    allowContactMentions: false,
    showProfileToContacts: false,
    allowContactDiscovery: false
  };
}
