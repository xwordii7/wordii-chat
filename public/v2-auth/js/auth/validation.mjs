export function validateUsername(raw) {
  const username = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^@/, "");

  if (!/^[a-z0-9_.]{3,24}$/.test(username)) {
    throw new Error(
      "Username must contain 3-24 letters, numbers, dots or underscores."
    );
  }

  if (username.startsWith(".") ||
      username.endsWith(".") ||
      username.includes("..")) {
    throw new Error("Invalid username format.");
  }

  return username;
}

export function validateName(raw) {
  const name = String(raw || "").trim();

  if (!name || name.length > 40) {
    throw new Error("Enter a valid name.");
  }

  return name;
}

export function validateDOB(raw, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    throw new Error("Enter a valid date of birth.");
  }

  const birth = new Date(raw + "T00:00:00Z");

  if (!Number.isFinite(birth.getTime()) ||
      birth.toISOString().slice(0, 10) !== raw ||
      birth > now) {
    throw new Error("Invalid date of birth.");
  }

  let age = now.getUTCFullYear() -
            birth.getUTCFullYear();

  if (
    now.getUTCMonth() < birth.getUTCMonth() ||
    (now.getUTCMonth() === birth.getUTCMonth() &&
     now.getUTCDate() < birth.getUTCDate())
  ) age--;

  if (age < 13 || age > 120) {
    throw new Error("Registration is unavailable.");
  }

  return {
    dob: raw,
    ageGroup: age < 18 ? "teen" : "adult"
  };
}

export function validateGender(raw) {
  const gender = String(raw || "");

  if (!["", "male", "female", "other"].includes(gender)) {
    throw new Error("Invalid gender selection.");
  }

  return gender || null;
}

export function validateEmail(raw) {
  const email = String(raw || "").trim().toLowerCase();

  if (!/^[^@\s]+@gmail\.com$/.test(email)) {
    throw new Error("Enter a valid Gmail address.");
  }

  return email;
}

export function validatePassword(password) {
  if (typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128) {
    throw new Error("Use a password of 8-128 characters.");
  }
}

export function defaultPrivacy() {
  return {
    isPublic: false,
    showOnline: false,
    allowUnknownMessages: false,
    allowUnknownCalls: false,
    showDOB: false,
    showGender: false
  };
}
