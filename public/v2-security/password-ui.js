import {
  changeAccountPassword
} from "./password-change.js";

export function openPasswordSettings() {
  if (document.getElementById("wdPasswordDialog")) return;

  const dialog = document.createElement("dialog");
  dialog.id = "wdPasswordDialog";
  dialog.className = "wd-security-dialog";

  dialog.innerHTML = `
    <form id="wdPasswordForm">
      <h2>Change password</h2>
      <label>Current password</label>
      <input name="current" type="password"
        autocomplete="current-password" required>
      <label>New password</label>
      <input name="next" type="password"
        autocomplete="new-password" minlength="8" required>
      <label>Confirm password</label>
      <input name="confirm" type="password"
        autocomplete="new-password" required>
      <p role="status" id="wdPasswordMessage"></p>
      <button type="submit">Change password</button>
      <button type="button" id="wdPasswordClose">Cancel</button>
    </form>
  `;

  document.body.appendChild(dialog);

  const form = dialog.querySelector("form");
  const message = dialog.querySelector("#wdPasswordMessage");
  const submit = form.querySelector('[type="submit"]');

  dialog.addEventListener("close", () => {
    form.reset();
    dialog.remove();
  });

  dialog.querySelector("#wdPasswordClose").onclick = () => {
    dialog.close();
  };

  form.onsubmit = async event => {
    event.preventDefault();
    submit.disabled = true;
    message.textContent = "Verifying...";

    try {
      await changeAccountPassword(
        form.elements.current.value,
        form.elements.next.value,
        form.elements.confirm.value
      );

      form.reset();
      message.textContent = "Password changed successfully.";
    } catch (error) {
      message.textContent =
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password"
        ? "Current password is incorrect."
        : "Password change failed. Check your details and try again.";
    } finally {
      submit.disabled = false;
    }
  };

  dialog.showModal();
}
