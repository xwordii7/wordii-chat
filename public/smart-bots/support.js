export function supportReply(text){

 const replies={
  "/login":
   "Check your email and password. Never share your password or OTP with a bot.",

  "/recovery":
   "Use the official account recovery option on the login screen.",

  "/bug":
   "Describe the issue, app version and device model. Send your report to officialwordii@gmail.com. Remove personal information from screenshots.",

  "/privacy":
   "Keep your personal information private. Block and report unwanted contact.",

  "/contact":
   "Official support: officialwordii@gmail.com",

  "/menu":
   "Wordii Support\n\n/login - Login help\n/recovery - Account recovery\n/bug - Report a bug\n/privacy - Privacy and safety\n/contact - Contact support"
 };

 return replies[text]||null;
}
