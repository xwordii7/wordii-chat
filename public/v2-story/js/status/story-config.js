export const STORY_CONFIG = Object.freeze({
  lifetimeMs:24*60*60*1000,

  defaultAudience:"private",

  audiences:Object.freeze([
    "private",
    "contacts",
    "close_friends"
  ]),

  maxVideoDuration:30,
  maxImageSize:10*1024*1024,
  maxVideoSize:20*1024*1024,

  publicSharing:false,
  requireAuthentication:true,
  requireMutualBlockCheck:true,
  requireApprovedContact:true,
  requireServerValidation:true,

  livePublishing:false
});
