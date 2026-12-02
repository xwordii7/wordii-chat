import { auth, authReady } from "./firebase.js";

import {
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const button = document.getElementById("logout");
const status = document.getElementById("status");

button.onclick = async () => {
  button.disabled = true;

  try {
    await authReady;
    await signOut(auth);
    location.replace("./login.html");
  } catch {
    status.textContent = "Unable to sign out. Please try again.";
    button.disabled = false;
  }
};
