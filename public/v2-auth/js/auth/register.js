import { auth } from "./firebase.js";
import {
  checkAccountAccess
} from "./account-access.js";
import {
  getRegistrationState
} from "./registration-recovery.js";
import {
  validateUsername,
  validateName,
  validateDOB,
  validateGender,
  validateEmail,
  validatePassword
} from "./validation.mjs";

import {
  beginRegistration,
  resendRegistrationOTP,
  finishRegistration,
  resumeRegistration
} from "./registration-flow.js";

import { collectProfile } from "./profile-data.js";
import { setLoading } from "./otp-ui.js";
import { AUTH_CONFIG } from "./config.js";

const $ = id => document.getElementById(id);
const steps = [...document.querySelectorAll(".reg-step")];

let current = 0;
let busy = false;
let pendingProfile = null;
let pendingUid = null;
let recoveryUid = null;

const today = new Date();

$("dob").max = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

function showMessage(text) {
  $("message").hidden = false;
  $("message").textContent = text;
}

function buttonLabel() {
  return current === 4 ? "Send OTP" :
    current === 5 ? "Verify & Create account" :
    "Next";
}

function render() {
  steps.forEach((step, i) => {
    step.hidden = i !== current;

    step.querySelectorAll("input, select")
      .forEach(input => {
        input.disabled = i !== current;
      });
  });

  $("stepCount").textContent =
    `Step ${current + 1} of ${steps.length}`;

  $("progressBar").style.width =
    `${(current + 1) / steps.length * 100}%`;

  $("next").textContent = buttonLabel();
  $("message").hidden = true;

  window.scrollTo(0, 0);
}

$("back").addEventListener("click", () => {
  if (busy) return;

  if (pendingProfile) {
    return showMessage(
      "Complete email verification first."
    );
  }

  if (current === 0) {
    location.href = "../../index.html";
    return;
  }

  current--;

  if (recoveryUid && current === 3) {
    current = 2;
  }

  render();
});

$("username").addEventListener("input", event => {
  event.target.value =
    event.target.value.toLowerCase();
});

$("togglePassword").addEventListener("click", () => {
  const visible = $("password").type === "password";

  $("password").type =
    visible ? "text" : "password";

  $("togglePassword").textContent =
    visible ? "Hide" : "Show";
});

$("otp").addEventListener("input", event => {
  event.target.value =
    event.target.value.replace(/\D/g, "").slice(0, 6);
});

$("registerForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (busy) return;

  $("message").hidden = true;

  try {
    if (current === 0) {
      $("username").value =
        validateUsername($("username").value);
    }

    if (current === 1) {
      validateName($("firstName").value);

      if ($("surname").value.trim()) {
        validateName($("surname").value);
      }
    }

    if (current === 2) {
      validateDOB($("dob").value);
      validateGender($("gender").value);
    }

    if (current === 3 && !recoveryUid) {
      validatePassword($("password").value);

      if ($("password").value !==
          $("confirmPassword").value) {
        throw new Error("Passwords do not match.");
      }
    }

    if (current === 4) {
      $("email").value =
        validateEmail($("email").value);

      if (!AUTH_CONFIG.registrationEnabled) {
        return showMessage(
          "Registration is temporarily unavailable. Please try again when account activation is enabled."
        );
      }


      if (
        !$("acceptedTerms").checked ||
        !$("acceptedPrivacy").checked
      ) {
        throw new Error(
          "Please accept the Terms of Service and acknowledge the Privacy Policy."
        );
      }

      const profile = collectProfile();

      busy = true;
      setLoading(true, "Sending OTP...");

      let result;

      if (recoveryUid) {
        const state = await getRegistrationState();

        if (
          !state.canResume ||
          state.uid !== recoveryUid ||
          auth.currentUser?.uid !== recoveryUid ||
          auth.currentUser?.email?.toLowerCase() !==
            $("email").value.toLowerCase()
        ) {
          throw new Error("Registration recovery unavailable.");
        }

        const resumed = await resumeRegistration();

        if (auth.currentUser?.uid !== recoveryUid) {
          throw new Error("Session changed.");
        }

        result = {
          ...resumed,
          uid: recoveryUid
        };

      } else {
        result = await beginRegistration(
          $("email").value,
          $("password").value
        );
      }

      pendingProfile = profile;
      pendingUid = result.uid;

      $("password").value = "";
      $("confirmPassword").value = "";

      current = 5;
      render();

      if (result.deliveryFailed) {
        $("resend").disabled = false;
        return showMessage(
          "OTP delivery failed. Please tap Resend OTP."
        );
      }

      return showMessage(
        result.verified
          ? "Email verified. Continue to create your profile."
          : "Verification code sent."
      );
    }

    if (current === 5) {
      if (!AUTH_CONFIG.registrationEnabled ||
          !pendingProfile) {
        throw new Error(
          "Live registration is not available yet."
        );
      }

      const user = auth.currentUser;

      if (!user || user.uid !== pendingUid) {
        throw new Error("Session expired. Please log in again.");
      }

      busy = true;
      setLoading(true, "Verifying...");
      await user.reload();

      if (auth.currentUser?.uid !== user.uid) {
        throw new Error("Session changed.");
      }

      if (!user.emailVerified &&
          !/^\d{6}$/.test($("otp").value)) {
        throw new Error("Enter the 6-digit OTP.");
      }

      busy = true;
      setLoading(true, "Verifying...");

      await finishRegistration(
        $("otp").value,
        pendingProfile,
        pendingUid
      );

      $("otp").value = "";
      pendingProfile = null;
      pendingUid = null;

      const access = await checkAccountAccess(user);

      if (auth.currentUser?.uid !== user.uid) {
        throw new Error("Session changed.");
      }

      showMessage(
        access.allowed === true &&
        access.reason === "ACTIVE"
          ? "Account activated successfully."
          : "Profile saved. Account activation is pending."
      );

      $("next").disabled = true;
      $("resend").disabled = true;

      setTimeout(() => {
        location.replace("./login.html");
      }, 1500);

      return;
    }

    current++;

    if (recoveryUid && current === 3) {
      current = 4;
    }

    render();

  } catch (error) {
    showMessage(error.message || "Please try again.");
  } finally {
    if (busy) {
      busy = false;

      if (pendingProfile || current !== 5) {
        setLoading(false, buttonLabel());
      } else {
        $("next").classList.remove("loading");
        $("next").disabled = true;
      }
    }
  }
});

$("resend").addEventListener("click", async () => {
  if (busy) return;

  if (!AUTH_CONFIG.registrationEnabled ||
      !pendingProfile) {
    return showMessage(
      "OTP delivery is currently unavailable."
    );
  }

  busy = true;
  $("resend").disabled = true;

  try {
    await resendRegistrationOTP(pendingUid);
    showMessage("A new verification code was requested.");
  } catch (error) {
    $("resend").disabled = false;
    showMessage(error.message);
  } finally {
    busy = false;
  }
});


render();

if (!AUTH_CONFIG.registrationEnabled) {
  showMessage(
    "New account registration is temporarily unavailable. Existing users can log in."
  );
  $("next").disabled = true;
}

async function initializeRecovery() {

  if (!AUTH_CONFIG.registrationEnabled) return;

  busy = true;
  setLoading(true, "Checking account...");

  try {

    const state = await getRegistrationState();

    if (
      state.canResume &&
      ["PROFILE_REQUIRED", "EMAIL_PENDING"]
        .includes(state.state) &&
      auth.currentUser?.uid === state.uid
    ) {

      recoveryUid = state.uid;
      $("email").value = auth.currentUser.email || "";
      $("email").readOnly = true;

      showMessage(
        state.state === "EMAIL_PENDING"
          ? "Complete your details and verify your email."
          : "Email verified. Complete your profile."
      );

    } else if (state.state === "ALREADY_ACTIVE") {

      location.replace("./login.html");

    } else if (state.state === "EMAIL_PENDING") {

      showMessage(
        "An incomplete account exists. Verify your registered email before continuing."
      );

    }

  } catch {

    showMessage("Unable to restore registration.");

  } finally {

    busy = false;
    setLoading(false, buttonLabel());

  }

}

initializeRecovery();
