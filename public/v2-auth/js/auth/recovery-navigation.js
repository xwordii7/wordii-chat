export function openRecoveryScreen(method) {

  const routes = {

    email:"./recovery-otp.html",

    mobile:"./mobile-recovery.html",

    success:"./reset-success.html",

    login:"./login.html"

  };

  if(!Object.hasOwn(routes,method)) {
    throw new Error("INVALID_RECOVERY_ROUTE");
  }

  window.location.assign(routes[method]);

}
