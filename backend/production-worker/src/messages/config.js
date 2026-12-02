export const MESSAGE_CONFIG = Object.freeze({

  enabled:false,

  maxTextLength:4000,

  supportedTypes:[
    "text",
    "image",
    "video",
    "audio"
  ],

  requireAuthentication:true,

  requireAccountEligibility:true,

  requireContactAuthorization:true,

  enforceBlockedUsers:true,

  allowMessageEditing:true,

  allowMessageReplies:true,

  allowMessageReactions:true,

  allowMessageDeletion:true,

  allowReadReceipts:true,

  allowTypingIndicator:true,

  allowProductionWrites:false

});
