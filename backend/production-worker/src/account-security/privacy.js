import {
  enforceAccountPrivacy
} from "../safety/privacy-enforcement.js";

const editableFields = Object.freeze([
  "showOnline",
  "showLastSeen",
  "showTyping",
  "readReceipts",
  "allowContactRequests",
  "allowFollowRequests",
  "allowContactMentions",
  "showProfileToContacts",
  "allowContactDiscovery",
  "isPublic"
]);

export function validatePrivacyUpdate({
  current,
  changes,
  ageGroup
}) {

  if(!["adult","teen"].includes(ageGroup)) {
    throw new Error("AGE_VERIFICATION_REQUIRED");
  }

  if(
    !changes ||
    typeof changes !== "object" ||
    Array.isArray(changes)
  ) {
    throw new Error("INVALID_PRIVACY");
  }

  const result = enforceAccountPrivacy({
    ageGroup,
    requestedPrivacy:current
  });

  for(const [key,value] of Object.entries(changes)) {

    if(
      !editableFields.includes(key) ||
      typeof value !== "boolean"
    ) {
      throw new Error("INVALID_PRIVACY_FIELD");
    }

    result[key] = value;
  }

  return enforceAccountPrivacy({
    ageGroup,
    requestedPrivacy:result
  });
}
