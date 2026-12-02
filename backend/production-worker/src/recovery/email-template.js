export function createRecoveryEmail(otp) {

  if (
    typeof otp !== "string" ||
    !/^[0-9]{6}$/.test(otp)
  ) {
    throw new Error("INVALID_OTP");
  }

  return {

    subject:"Wordii Chat - Password Reset Code",

    text:`
WORDII CHAT

Password Recovery

Your password recovery code is:

${otp}

This code expires in 5 minutes.

Never share this code with anyone.

If you did not request a password reset,
you can safely ignore this email.

Wordii Chat Security Team
`,

    html:`
<div style="background:#080A14;padding:30px;font-family:Arial,sans-serif;color:#FFFFFF">

<div style="max-width:480px;margin:auto;background:#191622;border:1px solid #594075;border-radius:20px;padding:30px">

<h2 style="color:#C084FC;text-align:center">
WORDII CHAT
</h2>

<h1 style="font-size:24px;text-align:center">
Password Recovery
</h1>

<p style="color:#D1D5DB;text-align:center">
Use the verification code below to continue resetting your password.
</p>

<div style="background:#29183F;border:1px solid #8B5CF6;border-radius:14px;padding:22px;text-align:center;font-size:32px;letter-spacing:8px;color:#FFFFFF">
${otp}
</div>

<p style="text-align:center;color:#C084FC">
Valid for 5 minutes
</p>

<p style="color:#FBBF24;font-size:13px">
Never share this code with anyone, including Wordii Chat administrators.
</p>

<p style="color:#9CA3AF;font-size:13px">
If you did not request this code, ignore this email.
</p>

<hr style="border:0;border-top:1px solid #30263E">

<p style="text-align:center;color:#9CA3AF;font-size:12px">
Wordii Chat Security Team
</p>

</div>
</div>
`

  };

}
