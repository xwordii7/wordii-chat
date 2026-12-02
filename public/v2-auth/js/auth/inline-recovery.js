import {
  createOTPInputs
} from "./otp-input.js";

import {
  clearRecoveryFlow
} from "./recovery-flow-session.js";

export function initializeInlineRecovery() {

  const panel = document.getElementById(
    "inlineRecoveryPanel"
  );

  const form = document.getElementById(
    "recoveryForm"
  );

  const verify = document.getElementById(
    "inlineVerifyOTP"
  );

  const resend = document.getElementById(
    "inlineResendOTP"
  );

  const cancel = document.getElementById(
    "inlineCancelOTP"
  );

  const status = document.getElementById(
    "inlineRecoveryStatus"
  );

  const timer = document.getElementById(
    "inlineRecoveryTimer"
  );

  const otp = createOTPInputs(
    document.getElementById(
      "inlineRecoveryOTP"
    ),
    6
  );

  function close() {

    clearRecoveryFlow();

    otp.clear();

    panel.hidden = true;

    form.hidden = false;

    verify.disabled = true;

    resend.disabled = true;

    status.textContent = "";

    timer.textContent = "";

  }

  cancel.addEventListener("click",close);

  window.addEventListener("pagehide",close);

  close();

  return {
    panel,
    otp,
    verify,
    resend,
    status,
    timer,
    close
  };

}
