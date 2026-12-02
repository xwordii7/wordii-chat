export function createGuardianEmailTemplate() {

  return {

    subject:"Wordii Chat - Guardian Consent Request",

    textContent:`
A guardian consent request has been initiated
for a Wordii Chat account.

Before providing consent, you must complete
independent guardian verification and review
the applicable privacy policy and terms.

Providing consent is voluntary.

Never share your password or verification codes.

If you did not expect this request,
you may safely ignore this message.

Wordii Chat
Account Safety Team
`.trim()

  };

}
