export const LOGIN_CONFIG = Object.freeze({
  emailLoginEnabled: true,
  usernameLoginEnabled: false,
  legacyUsernameSupported: true,
  phoneLoginEnabled: false,
  apiBase: "https://wordii-chat-v2-api.xwordii7.workers.dev",
  usernameEndpoint: "/auth/username-login",
  requestTimeout: 15000
});
