
import {
  initializeMobileOTPPanel
} from "./mobile-otp-panel.js";

import {
  MOBILE_RECOVERY
} from "./mobile-recovery-config.js";

const form = document.getElementById(
  "mobileRecoveryForm"
);

const button = document.getElementById(
  "sendMobileCode"
);

button.disabled = true;

form.addEventListener("submit",event => {

  event.preventDefault();

  // Remain disabled until existing-account-only
  // recovery enforcement is implemented.

});

window.addEventListener("pagehide",()=>{

  button.disabled = true;

});


const otpPanel = initializeMobileOTPPanel();

otpPanel.verify.disabled = true;
otpPanel.resend.disabled = true;
