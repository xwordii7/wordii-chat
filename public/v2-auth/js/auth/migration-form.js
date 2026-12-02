import {
  auth
} from "./firebase.js";

import {
  MIGRATION_CONFIG
} from "./migration-config.js";

import {
  completeExistingProfile
} from "./migration-api.js";

import {
  validateMigrationForm
} from "./migration-validation.js";

import {
  getMigrationError
} from "./migration-errors.js";

export function connectMigrationForm({
  form,button,status
}) {

  let busy = false;
  let eligibleUID = null;

  function refresh() {

    button.disabled =
      busy ||
      !MIGRATION_CONFIG.enabled ||
      !MIGRATION_CONFIG.apiBase ||
      !eligibleUID ||
      auth.currentUser?.uid !== eligibleUID ||
      !form.checkValidity();

  }

  form.addEventListener("input",refresh);
  form.addEventListener("change",refresh);

  form.addEventListener("submit",async event=>{

    event.preventDefault();

    if(busy || button.disabled) return;

    const uid = eligibleUID;

    let data;

    try {

      data = validateMigrationForm({

        firstName:
          document.getElementById("firstName").value,

        surname:
          document.getElementById("surname").value,

        dob:
          document.getElementById("dob").value,

        gender:
          document.getElementById("gender").value,

        acceptedTerms:
          document.getElementById("acceptTerms").checked,

        acceptedPrivacy:
          document.getElementById("acceptPrivacy").checked

      });

    } catch(error) {

      status.textContent = error.message;
      return;

    }

    busy = true;
    refresh();

    button.textContent = "Completing profile...";

    try {

      if(auth.currentUser?.uid !== uid) {
        throw new Error("SESSION_CHANGED");
      }

      await completeExistingProfile(data);

      if(auth.currentUser?.uid !== uid) {
        throw new Error("SESSION_CHANGED");
      }

      form.reset();
      eligibleUID = null;

      status.textContent =
        "Profile completed. Please log in again.";

    } catch(error) {

      status.textContent =
        getMigrationError(error);

    } finally {

      busy = false;
      button.textContent = "Continue";
      refresh();

    }

  });

  refresh();

  return {

    setEligible(uid) {
      eligibleUID = uid || null;
      refresh();
    },

    reset() {
      eligibleUID = null;
      refresh();
    }

  };

}
