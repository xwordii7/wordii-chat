import {
  getAuth,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export function openForgotPassword() {
  if (document.getElementById("wdRecoveryDialog")) return;

  const dialog = document.createElement("dialog");
  dialog.id = "wdRecoveryDialog";
  dialog.className = "wd-security-dialog";

  dialog.innerHTML = `
    <form>
      <h2>Forgot password?</h2>
      <p>Enter your registered email address to recover your account.</p>

      <label for="wdRecoveryEmail">Email address</label>
      <input id="wdRecoveryEmail" name="email"
        type="email" autocomplete="email"
        placeholder="Enter registered email" required>

      <p role="status" id="wdRecoveryMessage"></p>

      <button type="submit">Send reset link</button>
      <button type="button" id="wdRecoveryClose">
        Back to login
      </button>
    </form>
  `;

  document.body.appendChild(dialog);

  const form = dialog.querySelector("form");
  const message = dialog.querySelector("#wdRecoveryMessage");
  const submit = form.querySelector('[type="submit"]');

  dialog.querySelector("#wdRecoveryClose").onclick =
    () => dialog.close();

  dialog.addEventListener("close", () => {
    form.reset();
    dialog.remove();
  });

  form.onsubmit = async event => {
    event.preventDefault();
    submit.disabled = true;
    message.textContent = "Sending...";

    try {
      await sendPasswordResetEmail(
        getAuth(),
        form.elements.email.value.trim().toLowerCase()
      );

      message.textContent =
        "If an account exists, a reset link has been sent. Check your inbox and spam folder.";

    } catch (error) {
      message.textContent =
        error.code === "auth/user-not-found"
        ? "If an account exists, a reset link has been sent."
        : "Unable to process request. Please try again later.";
    } finally {
      submit.disabled = false;
    }
  };

  dialog.showModal();
}
