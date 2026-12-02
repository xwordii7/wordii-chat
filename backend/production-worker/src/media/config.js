export const MEDIA_CONFIG = Object.freeze({

  enabled:false,

  allowProductionWrites:false,

  requireAuthentication:true,

  requireChatMembership:true,

  requireAccountEligibility:true,

  requireBlockCheck:true,

  requireContentValidation:true,

  requireModeration:true,

  publicAccess:false,

  imageMaxBytes:10*1024*1024,

  videoMaxBytes:20*1024*1024,

  audioMaxBytes:5*1024*1024,

  allowedTypes:Object.freeze({

    image:Object.freeze([
      "image/jpeg",
      "image/png",
      "image/webp"
    ]),

    video:Object.freeze([
      "video/mp4",
      "video/webm"
    ]),

    audio:Object.freeze([
      "audio/webm",
      "audio/mp4",
      "audio/mpeg",
      "audio/ogg"
    ])

  })

});
