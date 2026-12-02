import {
  getAccountStatusMessage
} from "./account-status-messages.js";

export function createSessionGuardUI() {

  const root = document.createElement("section");

  root.id = "sessionGuard";

  root.innerHTML = `
    <div class="session-guard-card">

      <img
        class="session-guard-logo"
        src="../../assets/logo/wordii-logo.png"
        alt="Wordii Chat">

      <h1 class="session-guard-title">
        Wordii Chat
      </h1>

      <p class="session-guard-message"
         role="status"
         aria-live="polite">
        Verifying your account...
      </p>

      <button
        class="session-guard-button"
        type="button"
        hidden>
        Return to login
      </button>

    </div>
  `;

  document.body.appendChild(root);

  const message = root.querySelector(
    ".session-guard-message"
  );

  const button = root.querySelector(
    ".session-guard-button"
  );

  button.addEventListener("click",()=>{

    location.replace("../auth/login.html");

  });

  return {

    lock(reason="CHECKING_SESSION") {

      document.documentElement.dataset.sessionState =
        "locked";

      root.hidden = false;

      message.textContent =
        reason === "CHECKING_SESSION"
          ? "Verifying your account securely..."
          : getAccountStatusMessage(reason);

      button.hidden =
        reason === "CHECKING_SESSION";

    },

    unlock() {

      root.hidden = true;

      document.documentElement.dataset.sessionState =
        "allowed";

    }

  };

}
