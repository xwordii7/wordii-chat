import {
  getAuth,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export async function changeAccountPassword(
  currentPassword,
  newPassword,
  confirmPassword
) {
  const user = getAuth().currentUser;

  if (!user || user.isAnonymous || !user.email) {
    throw new Error("Please log in to your account.");
  }

  if (!currentPassword) {
    throw new Error("Enter your current password.");
  }

  if (newPassword.length < 8) {
    throw new Error("Use at least 8 characters.");
  }

  if (newPassword !== confirmPassword) {
    throw new Error("Passwords do not match.");
  }

  if (currentPassword === newPassword) {
    throw new Error("Choose a different password.");
  }

  const credential = EmailAuthProvider.credential(
    user.email,
    currentPassword
  );

  await reauthenticateWithCredential(
    user, credential
  );

  await updatePassword(user, newPassword);

  return true;
}
