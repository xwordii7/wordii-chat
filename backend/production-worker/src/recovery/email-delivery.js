import {
  createRecoveryEmail
} from "./email-template.js";

import {
  RECOVERY_DELIVERY
} from "./delivery-config.js";

export function createRecoveryEmailSender(sendMail) {

  if(typeof sendMail !== "function") {
    throw new Error("MAIL_PROVIDER_UNAVAILABLE");
  }

  return async function sendRecoveryEmail(
    env,email,otp
  ) {

    if(
      !RECOVERY_DELIVERY.emailEnabled ||
      env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      throw new Error("RECOVERY_EMAIL_DISABLED");
    }

    if(
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new Error("INVALID_EMAIL");
    }

    const template = createRecoveryEmail(otp);

    await sendMail(env,{
      to:email,
      subject:template.subject,
      text:template.text,
      html:template.html
    });

    return {delivered:true};

  };

}
