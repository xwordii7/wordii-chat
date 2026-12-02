import { auth, authReady } from "./firebase.js";

import {
  requestEmailVerification,
  refreshEmailVerification
} from "./email-verification.js";

const status = document.getElementById("status");
const send = document.getElementById("send");
const check = document.getElementById("check");

await authReady;
await auth.authStateReady();

if (!auth.currentUser) {
  location.replace("./login.html");
} else {
  send.onclick = async () => {
    send.disabled = true;

    try {
      const result = await requestEmailVerification();

      status.textContent = result.verified
        ? "Email already verified."
        : "Verification link sent. Check your inbox and spam folder.";
    } catch {
      status.textContent =
        "Unable to send email. Please wait and try again.";
    } finally {
      send.disabled = false;
    }
  };

  check.onclick = async () => {
    check.disabled = true;

    try {
      const result = await refreshEmailVerification();

      if (result.verified) {
        location.replace("./login.html");
      } else {
        status.textContent =
          "Email is not verified yet. Open your verification link.";
      }
    } catch {
      status.textContent =
        "Unable to check verification. Please try again.";
    } finally {
      check.disabled = false;
    }
  };
}
