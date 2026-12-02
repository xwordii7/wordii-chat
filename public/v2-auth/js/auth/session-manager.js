import { auth, authReady } from "./firebase.js";

import {
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export async function prepareLoginSession() {

  await authReady;

  await setPersistence(
    auth,
    browserLocalPersistence
  );

}

export async function getCurrentSession() {

  await authReady;
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) return null;

  await user.reload();

  if (auth.currentUser?.uid !== user.uid) {
    return null;
  }

  return {
    uid:user.uid,
    emailVerified:user.emailVerified
  };

}

export function watchLoginSession(callback) {

  return onAuthStateChanged(auth,user=>{

    callback(user ? {
      uid:user.uid,
      emailVerified:user.emailVerified
    } : null);

  });

}

export async function clearLoginSession() {
  await signOut(auth);
}
