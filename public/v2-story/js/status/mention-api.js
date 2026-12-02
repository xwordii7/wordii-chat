import { auth, authReady } from "../auth/firebase.js";
import { MENTION_CONFIG as config } from "./mention-config.js";

export async function searchMention(username) {
  const name = username.trim().replace(/^@/,"").toLowerCase();

  if (!/^[a-z0-9_]{3,15}(#[0-9]{3})?$/.test(name)) {
    throw new Error("Enter a valid username.");
  }

  if (!config.enabled || !config.apiBase) {
    throw new Error("Mention service is not connected yet.");
  }

  await authReady;

  const user = auth.currentUser;

  if (!user || user.emailVerified !== true) {
    throw new Error("Please log in first.");
  }

  const token = await user.getIdToken(true);

  if(auth.currentUser?.uid !== user.uid) {
    throw new Error("Account changed");
  }

  const response = await fetch(
    config.apiBase + "/mentions/search",
    {
      method:"POST",
      redirect:"error",
      credentials:"omit",
      signal:AbortSignal.timeout(15000),
      headers:{
        "Content-Type":"application/json",
        "Authorization":"Bearer "+token
      },
      body:JSON.stringify({username:name})
    }
  );

  if (!response.ok) {
    throw new Error("No eligible account found.");
  }

  const data = await response.json();

  if (!Array.isArray(data.accounts)) {
    throw new Error("Invalid server response.");
  }

  return data.accounts.filter(account =>
    typeof account.uid === "string" &&
    typeof account.username === "string" &&
    account.eligible === true
  ).slice(0,10);
}
