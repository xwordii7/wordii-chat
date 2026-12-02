export const REPORT_STATES = Object.freeze([
  "pending",
  "under_review",
  "resolved",
  "dismissed"
]);

export const MODERATION_ACTIONS = Object.freeze([
  "dismiss_report",
  "remove_story",
  "escalate_review"
]);

export function createModerationDecision({
  reportId,
  moderator,
  action,
  reason
}) {
  if (!moderator?.uid ||
      moderator.canModerateStories!==true ||
      moderator.suspended!==false) {
    throw new Error("Permission denied");
  }

  if (typeof reportId!=="string" || !reportId) {
    throw new Error("Invalid report");
  }

  if (!MODERATION_ACTIONS.includes(action)) {
    throw new Error("Invalid moderation action");
  }

  if (typeof reason!=="string" ||
      !reason.trim() || reason.length>500) {
    throw new Error("Moderation reason required");
  }

  return {
    reportId,
    moderatorUid:moderator.uid,
    action,
    reason:reason.trim(),
    createdAt:Date.now()
  };
}
