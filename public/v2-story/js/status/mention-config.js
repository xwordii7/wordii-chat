export const MENTION_CONFIG = Object.freeze({
  enabled: false,
  apiBase: "https://wordii-chat-v2-api.xwordii7.workers.dev",
  audience: "approved_contacts",
  requireAuthentication: true,
  requireMutualBlockCheck: true,
  requireRecipientPermission: true,
  requireServerValidation: true,
  notifyOnPublish: true,
  maxMentions: 10
});
