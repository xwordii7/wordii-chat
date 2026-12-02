import { auth, authReady } from "./firebase.js";
import { checkAccountAccess } from "./account-access.js";
import { getAccountStatusMessage } from "./account-status-messages.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const email = document.getElementById("basicEmail");
const status = document.getElementById("basicStatus");
const button = document.getElementById("refreshAccess");
const link = document.getElementById("verifyEmailLink");
await authReady;
await auth.authStateReady();
onAuthStateChanged(auth, async user => {
  email.textContent = "";
  link.hidden = true;
  if (!user) { location.replace("./login.html"); return; }
  try {
    await user.reload();
    if (auth.currentUser?.uid !== user.uid) return;
    email.textContent = user.email || "Unavailable";
    status.textContent = user.emailVerified ? "Email verified" : "Email verification required";
    link.hidden = user.emailVerified;
  } catch { status.textContent = "Unable to refresh account status."; }
});
button.onclick = async () => {
  button.disabled = true;
  try {
    const user = auth.currentUser;
    if (!user) { location.replace("./login.html"); return; }
    const result = await checkAccountAccess(user);
    if (auth.currentUser?.uid !== user.uid) return;
    if (result.allowed === true && result.reason === "ACTIVE") {
      location.replace("../home/index.html");
      return;
    }
    status.textContent = getAccountStatusMessage(result.reason);
    link.hidden = result.reason !== "EMAIL_VERIFICATION_REQUIRED";
  } catch { status.textContent = "Account service unavailable. Try again later."; }
  finally { button.disabled = false; }
};


const resetButton = document.getElementById("resetPassword");
const resetStatus = document.getElementById("resetStatus");

resetButton.onclick = async () => {
  const user = auth.currentUser;
  if (!user?.email) return;

  resetButton.disabled = true;

  try {
    const { sendPasswordResetEmail } = await import(
      "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"
    );

    if (auth.currentUser?.uid !== user.uid) return;

    await sendPasswordResetEmail(auth, user.email);

    if (auth.currentUser?.uid === user.uid) {
      resetStatus.textContent = "Password reset email sent.";
    }
  } catch {
    resetStatus.textContent = "Unable to send reset email.";
  } finally {
    resetButton.disabled = false;
  }
};
