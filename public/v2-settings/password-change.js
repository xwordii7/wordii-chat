
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";



import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export async function changeAccountPassword(
  currentPassword,
  newPassword,
  confirmPassword
) {
  const auth = getAuth();
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user || !user.email) {
    throw new Error("Please log in first.");
  }

  if (!user.providerData.some(
    provider=>provider.providerId==="password"
  )) {
    throw new Error(
      "Password login is not linked to this account."
    );
  }

  if (!currentPassword) {
    throw new Error("Enter current password.");
  }

  if (newPassword.length < 8) {
    throw new Error(
      "Use at least 8 characters."
    );
  }

  if (newPassword !== confirmPassword) {
    throw new Error("Passwords do not match.");
  }

  if (currentPassword === newPassword) {
    throw new Error(
      "Choose a different new password."
    );
  }

  const credential =
    EmailAuthProvider.credential(
      user.email,
      currentPassword
    );

  await reauthenticateWithCredential(
    user,credential
  );

  if (auth.currentUser?.uid !== user.uid) {
    throw new Error("Account changed. Try again.");
  }

  await updatePassword(user,newPassword);
}
