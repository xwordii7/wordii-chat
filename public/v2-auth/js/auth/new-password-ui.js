
import {
  getResetError
} from "./reset-errors.js";

import {
  checkPasswordStrength
} from "./password-strength.js";

import {
  connectPasswordVisibility
} from "./password-visibility.js";

import {
  verifyResetAuthorization,
  resetAccountPassword
} from "./secure-reset.js";

const form = document.getElementById("newPasswordForm");
const password = document.getElementById("newPassword");
const confirm = document.getElementById("confirmPassword");
const save = document.getElementById("savePassword");
const message = document.getElementById("passwordMessage");
const bar = document.getElementById("strengthBar");
const text = document.getElementById("strengthText");

const params = new URLSearchParams(location.search);

let code = params.get("mode")==="resetPassword"
  ? params.get("oobCode")
  : null;

history.replaceState(null,"",location.pathname);

let authorized = false;
let busy = false;

connectPasswordVisibility(
  password,document.getElementById("showNew")
);

connectPasswordVisibility(
  confirm,document.getElementById("showConfirm")
);

function refresh() {

  const strength = checkPasswordStrength(
    password.value
  );

  bar.style.width = strength.percent+"%";

  bar.style.background =
    strength.score<=2 ? "#F87171" :
    strength.score<=3 ? "#FBBF24" :
    "#34D399";

  text.textContent = strength.label;

  save.disabled =
    !authorized ||
    busy ||
    !strength.valid ||
    password.value!==confirm.value;

}

password.addEventListener("input",refresh);
confirm.addEventListener("input",refresh);

async function initialize() {

  try {

    await verifyResetAuthorization(code);

    authorized = true;

    message.textContent =
      "Recovery authorization verified.";

  } catch {

    authorized = false;

    message.textContent =
      "Invalid or expired recovery session. Request a new reset link.";

  }

  refresh();

}

form.addEventListener("submit",async event=>{

  event.preventDefault();

  if(!authorized || busy ||
     password.value!==confirm.value ||
     !checkPasswordStrength(password.value).valid) {
    return;
  }

  busy = true;
  refresh();

  save.textContent = "Updating...";

  try {

    await resetAccountPassword(
      code,password.value
    );

    code = null;
    authorized = false;

    password.value = "";
    confirm.value = "";

    message.textContent =
      "Password updated successfully. Please log in again.";


save.textContent = "Password updated";

window.location.replace(
  "./reset-success.html"
);


  } catch(error) {

    message.textContent = getResetError(error);

    save.textContent = "Update password";

  } finally {

    busy = false;
    refresh();

  }

});

initialize();
