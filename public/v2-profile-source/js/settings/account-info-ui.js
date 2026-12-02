import {
  getAccountInformation
} from "./account-info.js";

import { auth } from "../auth/firebase.js";
import { settingIcon } from "./icons.js";

export async function openAccountInformation() {

  const data = await getAccountInformation();

  const dialog = document.createElement("dialog");

  dialog.className =
    "settings-dialog settings-fullscreen account-info-page";

  dialog.innerHTML = `
    <button class="settings-page-back"
      aria-label="Back">←</button>

    <h2>Account information</h2>

    <p>Your Wordii account details and linked information.</p>

    <div class="account-info-hero">
      <img src="../../assets/logo/wordii-logo.png"
        alt="Wordii">
      <div>
        <strong id="infoName"></strong>
        <small id="infoUsername"></small>
        <span class="account-tag">Wordii Account</span>
      </div>
    </div>

    <div id="accountInfoRows"
      class="account-info-card"></div>

    <p id="infoStatus" role="status"></p>

    <button class="settings-action"
      id="infoClose">Close</button>
  `;

  document.body.append(dialog);

  const $ = id=>dialog.querySelector("#"+id);

  const uid = data?.uid;

  function addRow(icon,title,value,verified) {
    const row = document.createElement("div");

    row.className = "account-info-row";

    const text = document.createElement("div");
    text.className = "account-info-text";

    const label = document.createElement("strong");
    label.textContent = title;

    const detail = document.createElement("small");
    detail.textContent = value || "Not available";

    text.append(label,detail);

    row.append(settingIcon(icon),text);

    if (verified !== undefined) {
      const badge = document.createElement("span");

      badge.className = verified
        ? "info-verified"
        : "info-unverified";

      badge.textContent = verified
        ? "Verified"
        : "Not verified";

      row.append(badge);
    }

    $("accountInfoRows").append(row);

    return row;
  }

  function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Not available"
      : date.toLocaleString("en-IN");
  }

  $("infoName").textContent =
    data?.name || "Wordii Preview";

  $("infoUsername").textContent =
    data?.username || "Not signed in";

  addRow("account","Display name",data?.name);

  addRow("account","Username",data?.username);

  addRow(
    "email","Email (Gmail)",
    data?.email,
    data?.email !== "Not linked" && data
      ? data.emailVerified
      : undefined
  );

  addRow(
    "phone","Mobile number",
    data?.phone,
    data?.phoneVerified ? true : undefined
  );

  addRow(
    "calendar","Account created",
    formatDate(data?.createdAt)
  );

  addRow(
    "visibility","Last sign-in",
    formatDate(data?.lastLogin)
  );

  const uidRow = addRow(
    "protection","Account ID (UID)",data?.uid
  );

  if (data?.uid) {
    const copy = document.createElement("button");

    copy.className = "info-copy";
    copy.textContent = "Copy";

    copy.onclick = async ()=>{
      if (auth.currentUser?.uid !== uid) return;

      try {
        await navigator.clipboard.writeText(uid);
        $("infoStatus").textContent = "Account ID copied.";
      } catch {
        $("infoStatus").textContent = "Unable to copy.";
      }
    };

    uidRow.append(copy);
  }

  if (!data) {
    $("infoStatus").textContent =
      "Log in to view your actual account details.";

    const login = document.createElement("button");

    login.className = "settings-action";
    login.textContent = "Log in";

    login.onclick = ()=>{
      location.href = "../auth/login.html";
    };

    $("infoStatus").after(login);
  } else if (!data.profileAvailable) {
    $("infoStatus").textContent =
      "Profile details are currently unavailable.";
  }

  dialog.querySelector(".settings-page-back")
    .onclick = ()=>dialog.close();

  $("infoClose").onclick = ()=>dialog.close();

  const unsubscribe = auth.onAuthStateChanged(user=>{
    if (user?.uid !== uid && dialog.open) {
      dialog.close();
    }
  });

  dialog.addEventListener("close",()=>{
    unsubscribe();
    dialog.remove();
  },{once:true});

  dialog.showModal();
}
