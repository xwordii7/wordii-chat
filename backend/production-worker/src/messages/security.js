export const MESSAGE_SECURITY = Object.freeze({

  maxRequestsPerMinute:30,

  maxMessagesPerMinute:20,

  maxMessagesPerHour:300,

  maxRequestBytes:32768,

  requireAtomicRateLimit:true,

  requireVerifiedSession:true,

  requireServerTimestamp:true,

  requireIdempotencyKey:true,

  allowAnonymousMessages:false,

  allowBlockedUserMessages:false,

  logMessageContent:false,

  logAuthenticationTokens:false,

  logPrivateUserInformation:false

});
