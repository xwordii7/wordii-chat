import {
  auth,authReady
} from "./firebase.js";

import {
  checkAccountAccess
} from "./account-access.js";

import {
  isProtectedPage
} from "./protected-pages.js";

export async function verifyPageAccess(page) {

  const denied = reason => ({
    allowed:false,
    reason
  });

  if(!isProtectedPage(page)) {
    return denied("INVALID_PAGE");
  }

  try {

    await authReady;
    await auth.authStateReady();

    const user = auth.currentUser;

    if(!user) {
      return denied("LOGIN_REQUIRED");
    }

    const uid = user.uid;

    const result = await checkAccountAccess(user);

    if(auth.currentUser?.uid !== uid) {
      return denied("SESSION_CHANGED");
    }

    if(
      result.allowed !== true ||
      result.reason !== "ACTIVE"
    ) {
      return denied(
        result.reason || "ACCESS_DENIED"
      );
    }

    return {
      allowed:true,
      reason:"ACTIVE",
      uid
    };

  } catch {

    return denied(
      "SERVER_ELIGIBILITY_PENDING"
    );

  }

}
