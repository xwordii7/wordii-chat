import {
  auth
} from "./firebase.js";

import {
  checkAccountAccess
} from "./account-access.js";

import {
  navigateAccountStatus
} from "./profile-navigation.js";

import {
  getAccountStatusMessage
} from "./account-status-messages.js";

export async function completeLogin(user) {


  if (!user || auth.currentUser?.uid !== user.uid) {
    return {
      success:false,
      message:"Please log in again."
    };
  }

  await user.reload();

  if (auth.currentUser?.uid !== user.uid) {
    return {
      success:false,
      message:"Session changed."
    };
  }

  if (!user.emailVerified) {
    window.location.replace(
      "./email-verification.html"
    );

    return {
      success:true,
      redirected:true,
      message:"Please verify your email."
    };
  }

  await user.getIdToken(true);

  if (auth.currentUser?.uid !== user.uid) {
    return {
      success:false,
      message:"Session changed."
    };
  }

  const access = await checkAccountAccess(user);

  if(
    !user ||
    auth.currentUser?.uid !== user.uid
  ) {
    return {
      success:false,
      message:"Session changed. Please log in again."
    };
  }

  const navigated = navigateAccountStatus(access);

  if(navigated) {

    return {
      success:true,
      redirected:true,
      message:getAccountStatusMessage(access.reason)
    };

  }

  return {

    success:false,

    message:getAccountStatusMessage(
      access.reason
    )

  };

}
