import { auth } from "../auth/firebase.js";

const CONFIG = Object.freeze({
  enabled:false,
  apiBase:""
});

export async function sendStoryReport(payload) {
  if (!CONFIG.enabled || !CONFIG.apiBase) {
    throw new Error(
      "Live reporting is not connected yet."
    );
  }

  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user || user.emailVerified !== true) {
    throw new Error("Please sign in first.");
  }

  const token = await user.getIdToken(true);

  if(auth.currentUser?.uid !== user.uid) {
    throw new Error("Account changed");
  }

  const response = await fetch(
    CONFIG.apiBase+"/stories/report",{
      method:"POST",
      redirect:"error",
      credentials:"omit",
      signal:AbortSignal.timeout(15000),
      headers:{
        "Content-Type":"application/json",
        "Authorization":"Bearer "+token
      },
      body:JSON.stringify(payload)
    }
  );

  const result = await response.json();

  if (!response.ok || result.accepted!==true) {
    throw new Error("Unable to submit report.");
  }

  return result;
}
