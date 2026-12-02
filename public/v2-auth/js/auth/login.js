import { prepareLoginSession } from "./session-manager.js";
import { completeLogin } from "./login-navigation.js";
import { auth, authReady } from "./firebase.js";

import {
  loginAccount
} from "./unified-login.js";

import {
  getLoginErrorMessage
} from "./login-errors.js";

import {
  connectPasswordVisibility
} from "./password-visibility.js";

const form =
  document.getElementById("loginForm");

const identifier =
  document.getElementById("email");

const password =
  document.getElementById("password");

const message =
  document.getElementById("message");

const submit =
  document.getElementById("submit");

const toggle =
  document.getElementById("togglePassword");

connectPasswordVisibility(password,toggle);

let signingIn = false;

const retry = document.createElement("button");
retry.id = "wordiiLoginRetry";
retry.type = "button";
retry.textContent = "Retry account activation";
retry.hidden = true;

message.after(retry);

retry.onclick = async () => {

  if (signingIn) return;

  const user = auth.currentUser;

  if (!user || !user.emailVerified) {
    retry.hidden = true;
    showMessage("Please log in and verify your email.");
    return;
  }

  signingIn = true;
  retry.disabled = true;
  submit.disabled = true;

  showMessage("Checking account access...");

  try {
    const result = await completeLogin(user);

    if (!result.success) {
      showMessage(result.message);
    } else {
      retry.hidden = true;
    }

  } catch {
    showMessage("Account access unavailable. Please retry.");
  } finally {
    signingIn = false;
    retry.disabled = false;
    submit.disabled = false;
  }
};

function showMessage(text) {
  message.hidden = false;
  message.textContent = text;
}

form.addEventListener("submit",async event=>{

  event.preventDefault();

  if (signingIn) return;

  signingIn = true;
  submit.disabled = true;
  submit.textContent = "Signing in...";
  message.hidden = true;
  retry.hidden = true;

  try {

    await authReady;
    await prepareLoginSession();

    const result = await loginAccount(
      identifier.value.trim(),
      password.value
    );

    password.value = "";

    const navigation =
      await completeLogin(result.user);

    if (!navigation.success) {
      showMessage(navigation.message);
      retry.hidden = false;
    }

  } catch(error) {

    password.value = "";

    showMessage(
      getLoginErrorMessage(error)
    );

  } finally {

    signingIn = false;
    submit.disabled = false;
    submit.textContent = "Log in";

  }

});
