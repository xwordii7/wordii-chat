import {
  normalizePhoneNumber
} from "./phone-validation.js";

export function parseRecoveryIdentity(method,raw) {

  const value = String(raw || "").trim();

  if(method === "email" || method === "emailLink") {

    const email = value.toLowerCase();

    if(
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new Error("Enter a valid email address.");
    }

    return {
      method,
      identifier:email
    };

  }

  if(method === "mobile") {

    return {
      method,
      identifier:normalizePhoneNumber(value)
    };

  }

  throw new Error("Invalid recovery method.");

}
