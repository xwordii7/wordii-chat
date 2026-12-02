import {
  createOTPInputs
} from "./otp-input.js";

export function initializeMobileOTPPanel() {

  const panel = document.getElementById(
    "mobileVerifyPanel"
  );

  const container = document.getElementById(
    "mobileRecoveryOTP"
  );

  const inputs = createOTPInputs(container,6);

  const verify = document.getElementById(
    "verifyMobileCode"
  );

  const resend = document.getElementById(
    "resendMobileCode"
  );

  verify.disabled = true;
  resend.disabled = true;
  panel.hidden = true;

  return {
    inputs,
    panel,
    verify,
    resend
  };

}
