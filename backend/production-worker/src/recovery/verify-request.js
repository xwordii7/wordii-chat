export function validateVerificationRequest(body) {

  if (
    !body ||
    typeof body !== "object"
  ) {
    throw new Error("INVALID_REQUEST");
  }

  const {challengeId,otp} = body;

  if (
    typeof challengeId !== "string" ||
    !/^[a-f0-9]{64}$/.test(challengeId)
  ) {
    throw new Error("INVALID_CHALLENGE");
  }

  if (
    typeof otp !== "string" ||
    !/^[0-9]{6}$/.test(otp)
  ) {
    throw new Error("INVALID_OTP");
  }

  return {challengeId,otp};

}
