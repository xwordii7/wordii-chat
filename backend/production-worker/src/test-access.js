export function isAuthorizedV2Tester(env, uid) {
  return (
    env.FIREBASE_PROJECT_ID === "wordii-chat-v2" &&
    typeof uid === "string" &&
    uid.length > 0 &&
    Boolean(env.OTP_TEST_UID) &&
    uid === env.OTP_TEST_UID
  );
}

export function isControlledProfileTest(env, uid) {
  return (
    env.PROFILE_TEST_ENABLED === "true" &&
    isAuthorizedV2Tester(env, uid)
  );
}
