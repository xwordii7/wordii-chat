import {
  getFirebaseUser
} from "../firebase.js";

export async function verifyCurrentRecoveryAccount(
  env,identity
) {

  if (
    !env.OTP_TEST_UID ||
    identity?.uid !== env.OTP_TEST_UID
  ) {
    throw new Error("ACCOUNT_NOT_ELIGIBLE");
  }

  const account = await getFirebaseUser(
    env,identity.uid
  );

  if (
    !account ||
    account.localId !== identity.uid ||
    account.disabled ||
    account.deleted ||
    account.mfaInfo?.length
  ) {
    throw new Error("ACCOUNT_NOT_ELIGIBLE");
  }

  const validSince = Number(account.validSince);

  if (
    !Number.isFinite(validSince) ||
    !Number.isFinite(identity.authTime) ||
    identity.authTime < validSince
  ) {
    throw new Error("SESSION_INVALID");
  }

  return account;

}
