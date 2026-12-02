import { auth, authReady } from "./firebase.js";
import { AUTH_CONFIG } from "./config.js";

async function request(path, body = {}, expectedUid = null) {
  if (
    AUTH_CONFIG.apiBase !==
    "https://wordii-chat-v2-api.xwordii7.workers.dev" ||
    !["/send", "/verify", "/register/complete"].includes(path)
  ) {
    throw new Error("Authentication service is not connected.");
  }

  await authReady;

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication required.");
  }

  const uid = user.uid;

  if (expectedUid && uid !== expectedUid) {
    throw new Error("Session changed.");
  }

  const token = await user.getIdToken(true);

  if (auth.currentUser?.uid !== uid) {
    throw new Error("Session changed.");
  }

  const response = await fetch(
    AUTH_CONFIG.apiBase + path,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body),
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(15000)
    }
  );

  if (auth.currentUser?.uid !== uid) {
    throw new Error("Session changed.");
  }

  const result = await response.json()
    .catch(() => ({}));

  if (!response.ok || result.ok !== true) {
    throw new Error(
      result.error || "Service temporarily unavailable."
    );
  }

  if (auth.currentUser?.uid !== uid) {
    throw new Error("Session changed.");
  }

  return result;
}

export function sendOTP(expectedUid = null) {
  return request("/send", {}, expectedUid);
}

export async function verifyOTP(otp, expectedUid = null) {
  if (!/^\d{6}$/.test(otp)) {
    throw new Error("Enter a valid 6-digit OTP.");
  }

  await authReady;

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication required.");
  }

  const uid = user.uid;
  if (expectedUid && uid !== expectedUid) {
    throw new Error("Session changed.");
  }

  const result = await request("/verify", { otp }, uid);

  if (auth.currentUser?.uid !== uid) {
    throw new Error("Account changed. Please log in again.");
  }

  await user.reload();
  await user.getIdToken(true);

  if (auth.currentUser?.uid !== uid) {
    throw new Error("Account changed.");
  }

  if (!user.emailVerified) {
    throw new Error("Email verification incomplete.");
  }

  return result;
}

export function completeRegistration(profile, uid) {
  if (!uid) throw new Error("Session required.");
  return request("/register/complete", profile, uid);
}
