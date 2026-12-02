export const RECOVERY_API = Object.freeze({

  enabled: false,

  baseURL: "https://wordii-chat-v2-api.xwordii7.workers.dev",

  requestEndpoint: "/auth/recovery/request",

  verifyEndpoint: "/auth/recovery/verify",

  resendEndpoint: "/auth/recovery/resend",

  timeout: 15000

});
