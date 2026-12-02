import {
  getLinkedPhoneStatus
} from "./phone-account.js";

const form =
  document.getElementById("phoneLinkForm");

const linked =
  document.getElementById("linkedPhone");

const message =
  document.getElementById("phoneMessage");

const status =
  document.querySelector(".phone-status");

const submit =
  document.getElementById("sendPhoneOTP");

async function initialize() {

  try {

    const account =
      await getLinkedPhoneStatus();

    if (!account.signedIn) {

      linked.textContent = "Login required";

      message.textContent =
        "Please log in to manage your mobile number.";

      return;

    }

    if (account.linked) {

      linked.textContent =
        account.maskedNumber + " · Verified";

      status.classList.add("verified");

      message.textContent =
        "Your mobile number is already linked.";

    } else {

      linked.textContent = "Not linked";

      message.textContent =
        "Mobile linking is currently under development.";

    }

  } catch {

    linked.textContent = "Status unavailable";

    message.textContent =
      "Unable to check mobile number status.";

  }

}

submit.disabled = true;

form.addEventListener("submit",event=>{

  event.preventDefault();

  message.textContent =
    "Mobile verification is not enabled yet.";

});

initialize();
