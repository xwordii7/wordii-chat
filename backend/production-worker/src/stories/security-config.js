export const STORY_SECURITY = Object.freeze({
  publishingEnabled:false,
  reportingEnabled:false,
  moderationEnabled:false,

  publicStoriesAllowed:false,
  publicMediaAllowed:false,

  requireVerifiedIdentity:true,
  requireApprovedContacts:true,
  requireMutualBlockCheck:true,
  requireAgeAppropriateAccess:true,
  requireModerationApproval:true,

  serverControlledExpiry:true,
  lifetimeHours:24,

  maxImageBytes:10*1024*1024,
  maxVideoBytes:20*1024*1024,
  maxVideoSeconds:30
});
