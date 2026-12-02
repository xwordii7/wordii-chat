import { createOTPInputs } from "./otp-input.js";
import { RECOVERY_OPTIONS } from "./recovery-config.js";

const form = document.getElementById("otpForm");
const verify = document.getElementById("verifyOTP");
const resend = document.getElementById("resendOTP");
const message = document.getElementById("otpMessage");

const otp = createOTPInputs(
  document.getElementById("otpInputs"),
  RECOVERY_OPTIONS.otpLength
);

verify.disabled = true;
resend.disabled = true;

form.addEventListener("submit",event=>{

  event.preventDefault();

  message.textContent =
    "OTP recovery is not available yet.";

});



 // RECOVERY_SCREEN_PROTECTION_V628

message.textContent =
  "OTP recovery is currently unavailable. Please use the email reset link.";

window.addEventListener("pagehide",()=>{

  otp.clear();

  verify.disabled = true;
  resend.disabled = true;

});
