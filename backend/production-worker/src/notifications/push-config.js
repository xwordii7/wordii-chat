export function getPushConfig(env) {
  if (
    env.FIREBASE_PROJECT_ID!=="wordii-chat-v2" ||
    env.V2_PUSH_ENABLED!=="true" ||
    !env.V2_ONESIGNAL_APP_ID ||
    !env.V2_ONESIGNAL_API_KEY
  ) {
    return {
      enabled:false
    };
  }

  return {
    enabled:true,
    appId:env.V2_ONESIGNAL_APP_ID,
    apiKey:env.V2_ONESIGNAL_API_KEY
  };
}
