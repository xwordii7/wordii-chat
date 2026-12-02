import {
  recoverByEmail
} from "./password-recovery.js";

const form =
  document.getElementById("recoveryForm");

const email =
  document.getElementById("recoveryEmail");

const submit =
  document.getElementById("recoverySubmit");

const message =
  document.getElementById("recoveryMessage");

let running = false;

function showMessage(text) {
  message.hidden = false;
  message.textContent = text;
}

form.addEventListener("submit",async event=>{

  event.preventDefault();

  if (running) return;

  running = true;
  submit.disabled = true;
  submit.textContent = "Sending...";
  message.hidden = true;

  try {

    const result =
      await recoverByEmail(email.value);

    showMessage(result.message);

  } catch(error) {

    const errors = {
      "auth/invalid-email":
        "Enter a valid email address.",

      "auth/too-many-requests":
        "Too many requests. Try again later.",

      "auth/network-request-failed":
        "Check your internet connection."
    };

    showMessage(
      errors[error.code] ||
      "Unable to process recovery. Try again."
    );

  } finally {

    running = false;
    submit.disabled = false;
    submit.textContent = "Send reset link";

  }

});
