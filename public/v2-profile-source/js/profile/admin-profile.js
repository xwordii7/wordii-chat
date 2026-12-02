import {
  getAdminIdentity
} from "../admin/identity.js";

import {
  createAdminBadge
} from "../admin/badge.js";

import { auth } from "../auth/firebase.js";

let generation = 0;

auth.onIdTokenChanged(async user=>{
  const current = ++generation;

  const container =
    document.getElementById("badges");

  if (!container) return;

  container.replaceChildren();

  delete document.body.dataset.verifiedRole;

  if (!user) return;

  try {
    const identity = await getAdminIdentity();

    if (current !== generation ||
        !identity ||
        auth.currentUser?.uid !== identity.uid) {
      return;
    }

    const badge = createAdminBadge(identity);

    if (badge) {
      container.append(badge);

      document.body.dataset.verifiedRole =
        "admin";
    }

  } catch {
    console.warn("Admin identity unavailable");
  }
});
