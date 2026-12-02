export const RECOVERY_METHODS = Object.freeze({

  email: {
    title: "Registered Gmail",
    description: "Receive OTP on your registered email",
    enabled: false
  },

  mobile: {
    title: "Registered mobile number",
    description: "Receive OTP through SMS",
    enabled: false
  },

  emailLink: {
    title: "Email reset link",
    description: "Receive a secure password reset link",
    enabled: true
  }

});
