import { auth } from "../auth/firebase.js";

import {
  getFirestore,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const db = getFirestore(auth.app);

export async function getAccountInformation() {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) return null;

  let profile = {};
  let profileAvailable = false;

  try {
    const snapshot = await getDoc(
      doc(db,"users",user.uid)
    );

    if (snapshot.exists()) {
      profile = snapshot.data();
      profileAvailable = true;
    }
  } catch {
    // Auth details remain available.
  }

  if (auth.currentUser?.uid !== user.uid) {
    throw new Error("Account changed.");
  }

  return {
    uid:user.uid,
    name:profile.displayName ||
      profile.name ||
      user.displayName ||
      "Not available",

    username:profile.username ||
      "Not available",

    email:user.email || "Not linked",

    emailVerified:user.emailVerified,

    phone:user.phoneNumber || "Not linked",

    phoneVerified:!!user.phoneNumber,

    createdAt:user.metadata.creationTime,

    lastLogin:user.metadata.lastSignInTime,

    profileAvailable
  };
}
