import {
  createRecoveryEmailSender
} from "./email-delivery.js";

import {
  sendRecoveryMail
} from "./brevo.js";

export const sendRecoveryOTPEmail =
  createRecoveryEmailSender(
    sendRecoveryMail
  );
