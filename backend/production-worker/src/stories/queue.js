import {
  requireStoryModerator
} from "./admin-access.js";

const PRIORITY = {
  urgent:0,
  high:1,
  normal:2
};

export async function getModerationQueue({
  verifiedUid,
  repository,
  state="pending",
  limit=50
}) {
  await requireStoryModerator({
    verifiedUid,
    readUser:uid=>repository.readUser(uid),
    readModeratorPermission:uid=>
      repository.readModeratorPermission(uid)
  });

  if (![
    "pending",
    "under_review",
    "resolved",
    "dismissed"
  ].includes(state)) {
    throw new Error("Invalid queue state");
  }

  const pageSize = Number.isInteger(limit)
    ? Math.max(1,Math.min(100,limit))
    : 50;

  // Repository must order by priority and creation
  // time before applying the page limit.

  const reports = await repository.listReports({
    state,
    limit:pageSize
  });

  return reports
    .filter(report=>report.state===state)
    .sort((a,b)=>
      (PRIORITY[a.priority]??3)-
      (PRIORITY[b.priority]??3) ||
      a.createdAt-b.createdAt
    )
    .slice(0,pageSize)
    .map(report=>({
      id:report.id,
      storyId:report.storyId,
      reason:report.reason,
      details:report.details,
      priority:report.priority,
      state:report.state,
      createdAt:report.createdAt
    }));
}
