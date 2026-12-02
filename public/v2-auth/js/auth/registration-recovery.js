import { auth, authReady } from "./firebase.js";
import { AUTH_CONFIG } from "./config.js";
import { verifyServerAccountAccess } from "./account-access-api.js";

export async function getRegistrationState() {

  const denied = state => ({
    state,
    canResume: false
  });

  if (!AUTH_CONFIG.registrationEnabled) {
    return denied("REGISTRATION_UNAVAILABLE");
  }

  try {
    await authReady;
    await auth.authStateReady();

    const user = auth.currentUser;

    if (!user) {
      return denied("SIGNED_OUT");
    }

    const uid = user.uid;

    await user.reload();

    if (auth.currentUser?.uid !== uid) {
      return denied("SESSION_CHANGED");
    }

    if (!user.emailVerified) {
      return {
        state: "EMAIL_PENDING",
        uid,
        canResume: true,
        requiresEmailVerification: true
      };
    }

    const access = await verifyServerAccountAccess(user);

    if (auth.currentUser?.uid !== uid) {
      return denied("SESSION_CHANGED");
    }

    if (access.allowed === true &&
        access.reason === "ACTIVE") {
      return denied("ALREADY_ACTIVE");
    }

    if (access.allowed === false &&
        access.reason === "PROFILE_REQUIRED") {
      return {
        state: "PROFILE_REQUIRED",
        uid,
        canResume: true,
        requiresProfileActivation: true
      };
    }

    return denied(
      access.reason || "ACCOUNT_UNAVAILABLE"
    );

  } catch {
    return denied("SERVICE_UNAVAILABLE");
  }
}
