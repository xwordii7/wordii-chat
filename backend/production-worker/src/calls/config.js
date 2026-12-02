export function getCallConfig(env) {
  return Object.freeze({
    enabled:
      env.FIREBASE_PROJECT_ID === "wordii-chat-v2" &&
      env.CALLS_ENABLED === "true",

    voiceEnabled:env.VOICE_CALLS_ENABLED === "true",
    videoEnabled:env.VIDEO_CALLS_ENABLED === "true",

    requireApprovedContact:true,
    requireAccountEligibility:true,
    requireExplicitAcceptance:true,
    relayOnly:true,
    recordingEnabled:false,

    ringingTimeoutMs:30000,
    maxSignalBytes:65536,
    maxCandidates:128
  });
}
