
import {
  initializeInlineRecovery
} from "./inline-recovery.js";

import {
  RECOVERY_METHODS
} from "./recovery-methods.js";

import {
  parseRecoveryIdentity
} from "./recovery-identity.js";

import {
  recoverByEmail
} from "./password-recovery.js";

const form = document.getElementById("recoveryForm");
const identity = document.getElementById("recoveryIdentity");
const label = document.getElementById("identityLabel");
const message = document.getElementById("recoveryMessage");
const submit = document.getElementById("recoverySubmit");

const cards = document.querySelectorAll(".method-card");

let method = "emailLink";
let busy = false;

function selectMethod(next) {

  if(busy || !RECOVERY_METHODS[next]) return;

  method = next;

  cards.forEach(card=>{

    const selected = card.dataset.method === method;

    card.classList.toggle("selected",selected);

    card.setAttribute("aria-pressed",String(selected));

  });

  identity.value = "";

  if(method === "mobile") {

    label.textContent = "Registered mobile number";
    identity.type = "tel";
    identity.autocomplete = "tel";
    identity.placeholder = "+91 Enter mobile number";

  } else {

    label.textContent = "Registered Gmail";
    identity.type = "email";
    identity.autocomplete = "email";
    identity.placeholder = "Enter registered Gmail";

  }

  submit.textContent = method === "emailLink"
    ? "Send reset link"
    : "Send OTP";

  submit.disabled =
    RECOVERY_METHODS[method]?.enabled !== true ||
    method !== "emailLink";

  message.textContent = method === "emailLink"
    ? ""
    : "OTP recovery is currently unavailable.";

}

cards.forEach(card=>{

  card.addEventListener("click",()=>{
    selectMethod(card.dataset.method);
  });

});

document.getElementById("emailLinkMethod")
.addEventListener("click",()=>{
  selectMethod("emailLink");
});

form.addEventListener("submit",async event=>{

  event.preventDefault();

  if(
    busy ||
    RECOVERY_METHODS[method]?.enabled !== true ||
    method !== "emailLink"
  ) return;

  try {

    const data = parseRecoveryIdentity(
      method,identity.value
    );

    busy = true;
    submit.disabled = true;

    submit.textContent = "Sending...";

    await recoverByEmail(data.identifier);

    message.textContent =
      "If an account exists, a password reset link will be sent to your registered email.";

  } catch {

    message.textContent =
      "Unable to process the request. Please check your details or try again later.";

  } finally {

    busy = false;
    submit.disabled = false;
    submit.textContent = "Send reset link";

  }

});

selectMethod("emailLink");


const inlineRecovery =
  initializeInlineRecovery();
