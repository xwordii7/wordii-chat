import { db, auth, authReady } from "./firebase.js";
import { validateUsername } from "./validation.mjs";

import {
  doc,
  getDocFromServer
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export async function checkUsername(raw) {
  const username = validateUsername(raw);

  await authReady;

  if (!auth.currentUser) {
    return {
      username,
      available: null,
      status: "authentication-required"
    };
  }

  try {
    const snapshot = await getDocFromServer(
      doc(db, "usernames", username)
    );

    return {
      username,
      available: !snapshot.exists(),
      status: snapshot.exists() ? "taken" : "available"
    };
  } catch {
    return {
      username,
      available: null,
      status: "check-unavailable"
    };
  }
}
