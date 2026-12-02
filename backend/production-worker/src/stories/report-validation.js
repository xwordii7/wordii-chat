const REASONS = new Set([
  "harassment",
  "spam",
  "sexual",
  "violence",
  "child_safety",
  "privacy",
  "hate",
  "other"
]);

export function validateReport(data) {
  if (!data ||
      typeof data !== "object" ||
      Array.isArray(data)) {
    throw new Error("Invalid request");
  }

  const {
    storyId,
    reason,
    details=""
  } = data;

  if (typeof storyId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,150}$/.test(storyId)) {
    throw new Error("Invalid story ID");
  }

  if (!REASONS.has(reason)) {
    throw new Error("Invalid report reason");
  }

  if (typeof details !== "string" ||
      details.length>500) {
    throw new Error("Invalid report details");
  }

  return {
    storyId,
    reason,
    details:details.trim()
  };
}

export function reportPriority(reason) {
  if (reason==="child_safety" ||
      reason==="violence") {
    return "urgent";
  }

  if (reason==="harassment" ||
      reason==="sexual" ||
      reason==="privacy") {
    return "high";
  }

  return "normal";
}
