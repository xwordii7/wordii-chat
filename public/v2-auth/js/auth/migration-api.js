import {
  auth,authReady
} from "./firebase.js";

import {
  MIGRATION_CONFIG
} from "./migration-config.js";

export async function completeExistingProfile(data) {

  if(
    !MIGRATION_CONFIG.enabled ||
    !MIGRATION_CONFIG.apiBase
  ) {
    throw new Error("MIGRATION_UNAVAILABLE");
  }

  await authReady;
  await auth.authStateReady();

  const user = auth.currentUser;

  if(!user) {
    throw new Error("AUTHENTICATION_REQUIRED");
  }

  await user.reload();

  if(auth.currentUser?.uid !== user.uid) {
    throw new Error("SESSION_CHANGED");
  }

  if(!user.emailVerified) {
    throw new Error("VERIFICATION_REQUIRED");
  }

  const token = await user.getIdToken(true);

  const url = new URL(
    MIGRATION_CONFIG.endpoint,
    MIGRATION_CONFIG.apiBase
  );

  if(url.protocol !== "https:") {
    throw new Error("INVALID_API");
  }

  if(auth.currentUser?.uid !== user.uid) {
    throw new Error("SESSION_CHANGED");
  }

  const response = await fetch(url,{

    method:"POST",

    headers:{
      Authorization:`Bearer ${token}`,
      "Content-Type":"application/json"
    },

    body:JSON.stringify({

      firstName:data.firstName,
      surname:data.surname,
      dob:data.dob,
      gender:data.gender,

      acceptedTerms:data.acceptedTerms === true,
      acceptedPrivacy:data.acceptedPrivacy === true

    }),

    cache:"no-store",
    credentials:"omit",
    redirect:"error",

    signal:AbortSignal.timeout(
      MIGRATION_CONFIG.timeout
    )

  });

  const result = await response.json();

  if(auth.currentUser?.uid !== user.uid) {
    throw new Error("SESSION_CHANGED");
  }

  if(!response.ok || result.ok !== true) {
    throw new Error(
      result.error || "MIGRATION_FAILED"
    );
  }

  return result;

}
