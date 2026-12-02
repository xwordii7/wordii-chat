const ALLOWED_FIELDS = Object.freeze([
  "showOnline",
  "showLastSeen",
  "showTyping",
  "readReceipts",
  "allowContactMentions",
  "allowContactFollowRequests",
  "showProfileToContacts"
]);

export function validatePrivacySettings({
  verifiedUid,
  payload
}) {
  if (!verifiedUid) {
    throw new Error("Authentication required");
  }

  if (!payload ||
      typeof payload!=="object" ||
      Array.isArray(payload)) {
    throw new Error("Invalid privacy settings");
  }

  const settings = {};

  for (const key of Object.keys(payload)) {
    if (!ALLOWED_FIELDS.includes(key) ||
        typeof payload[key]!=="boolean") {
      throw new Error("Invalid privacy field");
    }
  }

  for (const key of ALLOWED_FIELDS) {
    settings[key] = payload[key]===true;
  }

  return {
    ownerUid:verifiedUid,
    settings,
    updatedAt:Date.now(),
    schemaVersion:1
  };
}
