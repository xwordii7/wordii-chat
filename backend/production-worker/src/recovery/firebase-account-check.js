import {
  getFirebaseUser
} from "../firebase.js";

export async function checkFirebaseRecoveryAccount(
  env,uid,email
) {

  if (
    !env.OTP_TEST_UID ||
    uid !== env.OTP_TEST_UID
  ) {
    return false;
  }

  try {

    const account = await getFirebaseUser(
      env,uid
    );

    return (

      account.localId === uid &&

      account.email === email &&

      account.emailVerified === true &&

      !account.disabled &&

      !account.deleted &&

      !account.mfaInfo?.length

    );

  } catch {

    return false;

  }

}
