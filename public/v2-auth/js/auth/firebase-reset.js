import {
  verifyPasswordResetCode,
  confirmPasswordReset
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  auth,
  authReady
} from "./firebase.js";

export async function validateResetCode(code) {

  await authReady;

  if (
    typeof code !== "string" ||
    !code ||
    code.length > 2048
  ) {
    throw new Error("INVALID_RESET_CODE");
  }

  await verifyPasswordResetCode(auth,code);

  return {authorized:true};

}

export async function completePasswordReset(
  code,password
) {

  await validateResetCode(code);

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    throw new Error("INVALID_PASSWORD");
  }

  await confirmPasswordReset(
    auth,code,password
  );

  return {success:true};

}
