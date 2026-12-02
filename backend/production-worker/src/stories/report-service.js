import {
  validateReport,
  reportPriority
} from "./report-validation.js";

import {
  canViewStory
} from "./permissions.js";

async function makeReportId(uid,storyId) {
  const input = new TextEncoder().encode(
    JSON.stringify([uid,storyId])
  );

  const digest = await crypto.subtle.digest(
    "SHA-256",input
  );

  return [...new Uint8Array(digest)]
    .map(value=>value.toString(16).padStart(2,"0"))
    .join("");
}

export async function submitStoryReport({
  verifiedUid,
  payload,
  repository,
  rateLimiter
}) {
  if (!verifiedUid) {
    throw new Error("Authentication required");
  }

  const data = validateReport(payload);

  const allowed = await rateLimiter.consume(
    verifiedUid,"story-report"
  );

  if (!allowed) {
    throw new Error("Report limit reached");
  }

  const story = await repository.readStory(
    data.storyId
  );

  if (!story ||
      story.id !== data.storyId ||
      story.ownerUid===verifiedUid) {
    throw new Error("Story unavailable");
  }

  const context =
    await repository.readStoryAccessContext(
      story,verifiedUid
    );

  if (context?.viewer?.uid !== verifiedUid) {
    throw new Error("ACCESS_DENIED");
  }

  if (!canViewStory({
    ...context,
    story,
    now:Date.now()
  })) {
    throw new Error("Story unavailable");
  }

  const id = await makeReportId(
    verifiedUid,data.storyId
  );

  const report = {
    id,
    storyId:data.storyId,
    ownerUid:story.ownerUid,
    reporterUid:verifiedUid,
    reason:data.reason,
    details:data.details,
    priority:reportPriority(data.reason),
    state:"pending",
    createdAt:Date.now(),
    schemaVersion:1
  };

  // Repository must perform atomic create-if-absent.
  // Existing reports must never be overwritten.

  await repository.createReportIfAbsent(report);

  return {
    accepted:true,
    reportId:id
  };
}
