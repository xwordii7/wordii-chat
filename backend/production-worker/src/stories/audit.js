import {
  createModerationDecision
} from "./moderation.js";

export function createStoryAuditRecord({
  report,
  moderator,
  action,
  reason
}) {
  if (!report?.id || !report?.storyId) {
    throw new Error("Invalid report");
  }

  if (!["pending","under_review"]
      .includes(report.state)) {
    throw new Error("Report already resolved");
  }

  const decision = createModerationDecision({
    reportId:report.id,
    moderator,
    action,
    reason
  });

  return {
    id:crypto.randomUUID(),
    ...decision,
    storyId:report.storyId,
    previousState:report.state,
    nextState:
      action==="dismiss_report" ? "dismissed" :
      action==="remove_story" ? "resolved" :
      "under_review",
    schemaVersion:1
  };
}
