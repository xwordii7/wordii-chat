export const RECOVERY_DELIVERY = Object.freeze({

  emailEnabled:false,

  smsEnabled:false,

  emailSubject:
    "Wordii Chat - Password Reset Code",

  expiryMinutes:5,

  logOTP:false,

  logDestination:false,

  cancelChallengeOnFailure:true,

  allowUnverifiedDestination:false

});
