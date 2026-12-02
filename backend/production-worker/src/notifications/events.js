const TYPES = Object.freeze({
  message:"New message",
  story_like:"Story like",
  story_reply:"Story reply",
  mention:"New mention",
  follow_request:"Follow request",
  announcement:"Wordii announcement",
  account_created:"New account registered",
  appeal_received:"New account appeal",
  report_received:"New moderation report"
});

export function createNotificationEvent({
  type,
  recipientUid,
  actorUid=null,
  chatId=null,
  referenceId=null
}) {
  if (!Object.hasOwn(TYPES,type)) {
    throw new Error("Invalid notification type");
  }

  if (typeof recipientUid!=="string" ||
      !recipientUid) {
    throw new Error("Invalid recipient");
  }

  return {
    id:crypto.randomUUID(),
    type,
    recipientUid,
    actorUid,
    chatId,
    referenceId,
    title:TYPES[type],
    body:"Open Wordii Chat to view.",
    createdAt:Date.now(),
    readAt:null,
    schemaVersion:1
  };
}
