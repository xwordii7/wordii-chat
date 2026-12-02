import { loginAccount } from "./unified-login.js";
import { getLoginErrorMessage } from "./login-errors.js";
import { createLoginLock } from "./login-lock.js";

export function connectLoginForm({
  form,
  identifier,
  password,
  submitButton,
  status,
  onSuccess
}) {

  const lock = createLoginLock(submitButton);

  form.addEventListener("submit", async event => {

    event.preventDefault();

    if (lock.isRunning()) return;

    status.textContent = "";

    await lock.run(async () => {

      try {

        const result = await loginAccount(
          identifier.value,
          password.value
        );

        password.value = "";

        status.textContent = "Login successful.";

        await onSuccess(result.user);

      } catch (error) {

        password.value = "";

        status.textContent =
          getLoginErrorMessage(error);

      }

    });

  });

}
