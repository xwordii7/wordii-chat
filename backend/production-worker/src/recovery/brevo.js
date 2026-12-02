export async function sendRecoveryMail(env,message) {

  if (
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    env.RECOVERY_EMAIL_ENABLED !== "true"
  ) {
    throw new Error("RECOVERY_EMAIL_DISABLED");
  }

  if (
    !env.BREVO_API_KEY ||
    !env.SENDER_EMAIL ||
    !env.SENDER_NAME
  ) {
    throw new Error("MAIL_PROVIDER_UNAVAILABLE");
  }

  const response = await fetch(
    "https://api.brevo.com/v3/smtp/email",
    {
      method:"POST",

      headers:{
        "api-key":env.BREVO_API_KEY,
        "Content-Type":"application/json"
      },

      body:JSON.stringify({

        sender:{
          name:env.SENDER_NAME,
          email:env.SENDER_EMAIL
        },

        to:[{email:message.to}],

        subject:message.subject,

        htmlContent:message.html,

        textContent:message.text

      }),

      signal:AbortSignal.timeout(15000)

    }
  );

  if(!response.ok) {

    console.error(
      "RECOVERY_BREVO_DELIVERY",
      response.status
    );

    throw new Error("RECOVERY_DELIVERY_FAILED");

  }

  return true;

}
