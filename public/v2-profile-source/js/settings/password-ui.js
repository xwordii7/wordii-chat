import { auth } from "../auth/firebase.js";
import { changeAccountPassword } from "./password-change.js";
import { requestPasswordReset } from "./security.js";

export async function openPasswordPage() {
  await auth.authStateReady();

  const dialog = document.createElement("dialog");
  dialog.className = "password-page";

  dialog.innerHTML = `
    <header class="password-header">
      <button id="pwBack" aria-label="Back">←</button>
      <h2>Password & security</h2>
    </header>

    <div class="password-content">

      <div class="security-hero">
        <div class="security-logo">
          <svg viewBox="0 0 24 24"
            fill="none" stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round">
            <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6z"/>
            <path d="m8 12 3 3 5-6"/>
          </svg>
        </div>
        <h2>Secure your account</h2>
        <p>Wordii Account Protection</p>
      </div>

      <div class="password-tabs">
        <button id="changeTab" class="active">
          Change password
        </button>
        <button id="forgotTab">
          Forgot password
        </button>
      </div>

      <form id="changeForm">

        <div id="passwordFields"></div>

        <p class="password-hint">
          Use at least 8 characters and a unique password.
        </p>

        <button class="password-primary"
          id="updatePassword" type="submit">
          Update password
        </button>

      </form>

      <section id="forgotPanel" hidden>

        <h3>Choose recovery method</h3>

        <button class="recovery-card" id="emailRecovery">
          <span class="recovery-icon">✉</span>
          <span>
            <strong>Linked Gmail</strong>
            <small>Send secure password reset link</small>
          </span>
        </button>

        <button class="recovery-card" id="phoneRecovery" disabled>
          <span class="recovery-icon">☎</span>
          <span>
            <strong>Linked mobile number</strong>
            <small>SMS OTP — Not connected yet</small>
          </span>
        </button>

      </section>

      <p id="passwordStatus" role="status"></p>

    </div>
  `;

  document.body.append(dialog);

  const $ = id => dialog.querySelector("#"+id);

  const fields = [
    ["currentPassword","Current password","current-password"],
    ["newPassword","New password","new-password"],
    ["confirmPassword","Confirm new password","new-password"]
  ];

  for (const [id,label,autocomplete] of fields) {
    const group = document.createElement("div");
    group.className = "password-field";

    group.innerHTML = `
      <label for="${id}">${label}</label>
      <div class="password-input">
        <input id="${id}" type="password"
          autocomplete="${autocomplete}"
          placeholder="${label}"
          required maxlength="128">
        <button type="button"
          aria-label="Show password">
          <svg viewBox="0 0 24 24"
            width="21" height="21"
            fill="none" stroke="currentColor"
            stroke-width="1.6">
            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
      </div>
    `;

    const input = group.querySelector("input");
    const toggle = group.querySelector("button");

    toggle.onclick = ()=>{
      const visible = input.type === "password";

      input.type = visible ? "text" : "password";

      toggle.setAttribute(
        "aria-label",
        visible ? "Hide password" : "Show password"
      );
    };

    $("passwordFields").append(group);
  }

  const status = $("passwordStatus");
  const originalUid = auth.currentUser?.uid;

  function clearPasswords() {
    for (const [id] of fields) {
      $(id).value = "";
      $(id).type = "password";
    }
  }

  function showTab(forgot) {
    clearPasswords();

    $("changeForm").hidden = forgot;
    $("forgotPanel").hidden = !forgot;

    $("changeTab").classList.toggle("active",!forgot);
    $("forgotTab").classList.toggle("active",forgot);

    status.textContent = "";
  }

  $("changeTab").onclick = ()=>showTab(false);
  $("forgotTab").onclick = ()=>showTab(true);

  $("pwBack").onclick = ()=>dialog.close();

  const errors = {
    "auth/wrong-password":"Current password is incorrect.",
    "auth/invalid-credential":"Current password is incorrect or credentials are invalid.",
    "auth/weak-password":"Choose a stronger password.",
    "auth/too-many-requests":"Too many attempts. Try again later.",
    "auth/network-request-failed":"Check your internet connection.",
    "auth/requires-recent-login":"Please log in again."
  };

  $("changeForm").onsubmit = async event=>{
    event.preventDefault();

    if (!originalUid ||
        auth.currentUser?.uid !== originalUid) {
      status.textContent = "Please log in first.";
      return;
    }

    const button = $("updatePassword");

    button.disabled = true;
    button.textContent = "Verifying...";
    status.textContent = "";

    try {
      await changeAccountPassword(
        $("currentPassword").value,
        $("newPassword").value,
        $("confirmPassword").value
      );

      clearPasswords();

      status.textContent =
        "Password updated successfully.";

      status.style.color = "#34D399";

    } catch(error) {
      status.style.color = "#FB7185";

      status.textContent =
        errors[error.code] ||
        (!error.code ? error.message :
          "Unable to update password.");

    } finally {
      button.disabled = false;
      button.textContent = "Update password";
    }
  };

  $("emailRecovery").onclick = async ()=>{
    if (!originalUid ||
        auth.currentUser?.uid !== originalUid) {
      status.textContent = "Please log in first.";
      return;
    }

    $("emailRecovery").disabled = true;

    try {
      await requestPasswordReset();

      status.style.color = "#34D399";
      status.textContent =
        "Password reset link requested. Check your registered email.";

    } catch {
      status.style.color = "#FB7185";
      status.textContent =
        "Unable to send password reset email.";
      $("emailRecovery").disabled = false;
    }
  };

  if (!originalUid) {
    $("updatePassword").disabled = true;
    $("emailRecovery").disabled = true;

    status.textContent =
      "Preview mode. Log in to manage your password.";
  }

  const unsubscribe = auth.onAuthStateChanged(user=>{
    if (user?.uid !== originalUid && dialog.open) {
      clearPasswords();
      dialog.close();
    }
  });

  dialog.addEventListener("close",()=>{
    clearPasswords();
    unsubscribe();
    dialog.remove();
  },{once:true});

  dialog.showModal();
}
