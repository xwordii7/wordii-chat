import {
  auth,authReady
} from "./firebase.js";

import {
  verifyPasswordResetCode,
  confirmPasswordReset
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export async function verifyResetAuthorization(code) {

  await authReady;

  if(
    typeof code !== "string" ||
    !code ||
    code.length > 2048
  ) {
    throw new Error("INVALID_RESET_SESSION");
  }

  const email = await verifyPasswordResetCode(
    auth,code
  );

  if(typeof email !== "string" || !email) {
    throw new Error("INVALID_RESET_ACCOUNT");
  }

  return true;

}

export async function resetAccountPassword(
  code,newPassword
) {

  if(
    typeof newPassword !== "string" ||
    newPassword.length < 8 ||
    newPassword.length > 128
  ) {
    throw new Error("INVALID_PASSWORD");
  }

  await verifyResetAuthorization(code);

  await confirmPasswordReset(
    auth,
    code,
    newPassword
  );

  return {ok:true};

}
