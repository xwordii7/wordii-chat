import {
  verifyServerAccountAccess
} from "./account-access-api.js";

import {
  MIGRATION_CONFIG
} from "./migration-config.js";

import {
  connectMigrationForm
} from "./migration-form.js";

import {
  auth,authReady,db
} from "./firebase.js";

import {
  doc,getDocFromServer
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const username =
  document.getElementById("existingUsername");

const status =
  document.getElementById("completionStatus");

const button =
  document.getElementById("completeProfile");

const form =
  document.getElementById("completionForm");

const migrationForm = connectMigrationForm({
  form,button,status
});

await authReady;

let sequence = 0;

onAuthStateChanged(auth,async user=>{

  const current = ++sequence;

  migrationForm.reset();
  form.reset();
  username.textContent = "Checking account...";

  if(!user) {

    username.textContent = "Not signed in";
    status.textContent = "Please log in first.";
    return;

  }

  try {

    await user.reload();

    if(
      current !== sequence ||
      auth.currentUser?.uid !== user.uid
    ) return;

    if(!user.emailVerified) {

      username.textContent = "Verification required";
      status.textContent =
        "Please verify your registered email.";
      return;

    }

    const snapshot = await getDocFromServer(
      doc(db,"users",user.uid)
    );

    if(
      current !== sequence ||
      auth.currentUser?.uid !== user.uid
    ) return;

    if(!snapshot.exists()) {

      username.textContent = "Profile unavailable";
      return;

    }

    const profile = snapshot.data();

    if(
      profile.suspended === true ||
      profile.disabled === true ||
      profile.deleted === true
    ) {

      username.textContent = "Account unavailable";
      return;

    }

    username.textContent =
      profile.username || "Existing account";

    const access =
      await verifyServerAccountAccess(user);

    if(
      current !== sequence ||
      auth.currentUser?.uid !== user.uid
    ) return;

    if(
      access.allowed === false &&
      access.reason === "LEGACY_ACCOUNT" &&
      MIGRATION_CONFIG.enabled &&
      MIGRATION_CONFIG.apiBase
    ) {

      migrationForm.setEligible(user.uid);

      status.textContent =
        "Complete your profile to continue.";

    } else {

      migrationForm.reset();

      status.textContent =
        "Profile completion is currently unavailable.";

    }

  } catch {

    if(current !== sequence) return;

    username.textContent = "Unable to load account";

  }

});
