export const RECOVERY_ROUTES = Object.freeze({

  request:"/auth/recovery/request",

  verify:"/auth/recovery/verify",

  resend:"/auth/recovery/resend",

  enabled:false

});

export function isRecoveryRoute(path) {

  return [

    RECOVERY_ROUTES.request,

    RECOVERY_ROUTES.verify,

    RECOVERY_ROUTES.resend

  ].includes(path);

}
