import { openBlockedAccounts } from "./blocked-ui.js";
import { openAccountInformation } from "./account-info-ui.js";
import { openPasswordPage } from "./password-ui.js";
import { settingIcon } from "./icons.js";
import {
  openPrivacyStore
} from "./privacy.js";

import {
  requestPasswordReset,
  logoutAccount
} from "./security.js";

import { auth } from "../auth/firebase.js";

const $ = id=>document.getElementById(id);

function make(tag,text,className) {
  const node = document.createElement(tag);

  if (text!==undefined) {
    node.textContent = text;
  }

  if (className) node.className = className;

  return node;
}

function openDialog(title,description) {
  const dialog =
    document.createElement("dialog");


dialog.className = "settings-dialog";

if (title !== "Log out?") {
  dialog.classList.add("settings-fullscreen");

  const back = make(
    "button","←","settings-page-back"
  );

  back.setAttribute("aria-label","Back to settings");

  back.onclick = ()=>dialog.close();

  dialog.append(back);
}


  dialog.append(make("h2",title));

  if (description) {
    dialog.append(make("p",description));
  }

  dialog.addEventListener(
    "close",()=>dialog.remove(),{once:true}
  );

  document.body.append(dialog);
  dialog.showModal();

  return dialog;
}

function addAction(dialog,label,action,secondary=false) {
  const button = make(
    "button",label,
    "settings-action"+
    (secondary?" secondary":"")
  );

  button.onclick = action;

  dialog.append(button);

  return button;
}

function information(title,description) {
  const dialog = openDialog(
    title,description
  );

  addAction(
    dialog,"Close",()=>dialog.close()
  );
}

async function privacySettings() {
  const store = await openPrivacyStore();

  const values = await store.read();

  const dialog = openDialog(
    "Privacy controls",
    "Local preferences. Server enforcement is pending."
  );

  const labels = {
    showOnline:"Show online status",
    showLastSeen:"Show last seen",
    showTyping:"Show typing indicator",
    readReceipts:"Read receipts",
    allowContactMentions:"Allow contact mentions",
    allowContactFollowRequests:"Allow contact follow requests",
    showProfileToContacts:"Show profile to approved contacts"
  };

  for (const [key,label] of Object.entries(labels)) {
    const row = make(
      "label",undefined,"setting-toggle"
    );

    const input = document.createElement("input");

    input.type = "checkbox";
    input.checked = values[key];

    input.onchange = ()=>{
      values[key] = input.checked;
    };

    row.append(make("span",label),input);

    dialog.append(row);
  }

  const status = make("p","");

  dialog.append(status);

  const save = addAction(
    dialog,"Save privacy settings",
    async ()=>{
      save.disabled = true;

      try {
        await store.save(values);
        dialog.close();
      } catch {
        status.textContent =
          "Unable to save preferences.";
      } finally {
        save.disabled = false;
      }
    }
  );

  addAction(
    dialog,"Cancel",()=>dialog.close(),true
  );
}


function passwordSettings() {
  return openPasswordPage();
}

function confirmLogout() {
  const dialog = openDialog(
    "Log out?",
    "Your account will be signed out on this device."
  );

  const status = make("p","");

  dialog.append(status);

  const confirm = addAction(
    dialog,"Log out",async ()=>{
      confirm.disabled = true;

      try {
        await logoutAccount();
      } catch {
        status.textContent =
          "Unable to log out.";

        confirm.disabled = false;
      }
    }
  );

  addAction(
    dialog,"Cancel",()=>dialog.close(),true
  );
}


const descriptions = {
  account:"Name, username and email",
  password:"Password and verification",
  phone:"Manage your linked mobile number",
  protection:"Devices and login activity",
  visibility:"Active status and last seen",
  privacy:"Control your interactions",
  blocked:"Manage blocked users",
  notifications:"Messages and alerts",
  appearance:"Themes and colours",
  storage:"Manage local app data",
  help:"Contact Wordii support",
  legal:"Policies and legal information",
  delete:"Manage account deletion"
};

const groups = [
  {
    title:"Account & security",
    items:[
      ["account","Account information",openAccountInformation],

      ["password","Password & security",
        passwordSettings],


      ["phone","Mobile number",()=>{
        location.href = "../auth/link-phone.html";
      }],

      ["protection","Account protection",()=>{
        information(
          "Account protection",
          "Session management and login alerts are not connected yet."
        );
      }]
    ]
  },

  {
    title:"Privacy",
    items:[
      ["visibility","Online visibility",privacySettings],
      ["privacy","Privacy controls",privacySettings],

      ["blocked","Blocked accounts",openBlockedAccounts]
    ]
  },

  {
    title:"Preferences",
    items:[
      ["notifications","Notifications",()=>{
        location.href =
          "../notifications/index.html?from=settings";
      }],

      ["appearance","Appearance",()=>{
        information(
          "Appearance",
          "Wordii dark neon theme is currently active."
        );
      }],

      ["storage","Storage",()=>{
        information(
          "Storage",
          "Local stories and posts are stored on this device."
        );
      }]
    ]
  },

  {
    title:"Support & legal",
    items:[
      ["help","Help & support",()=>{
        information(
          "Help & support",
          "Contact officialwordii@gmail.com"
        );
      }],

      ["legal","Privacy policy",()=>{
        location.href =
          "https://wordii-hub.web.app/privacy-policy-amazon.html";
      }],

      ["legal","Terms of service",()=>{
        information(
          "Terms of service",
          "V2 terms are pending final review."
        );
      }],

      ["delete","Delete account",()=>{
        information(
          "Delete account",
          "Permanent deletion is not connected in this preview. Contact officialwordii@gmail.com for account deletion assistance."
        );
      }]
    ]
  }
];

for (const group of groups) {
  const section = make(
    "section",undefined,"settings-group"
  );

  section.append(make("h3",group.title));

  const card = make(
    "div",undefined,"settings-card"
  );

  for (const [icon,title,action] of group.items) {
    const row = make(
      "button",undefined,"settings-row"
    );

    row.append(
      settingIcon(icon),
      (()=>{
      const text = make("span",undefined,"settings-title");
      text.append(
        make("strong",title),
        make("small",descriptions[icon] || "")
      );
      return text;
    })(),
      make("span","›","settings-arrow")
    );

    row.onclick = ()=>{
      Promise.resolve()
        .then(action)
        .catch(()=>{
          $("status").textContent =
            "Unable to open this setting.";
        });
    };

    card.append(row);
  }

  section.append(card);

  $("settingsList").append(section);
}

$("profile").onclick = ()=>{
  location.href = "../profile/index.html";
};

$("back").onclick = ()=>{
  location.href = "../home/index.html";
};

$("logout").onclick = confirmLogout;

auth.onAuthStateChanged(user=>{
  $("accountName").textContent =
    user?.displayName ||
    (user?"My account":"Wordii Preview");
});
