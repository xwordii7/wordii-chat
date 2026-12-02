export function createVerificationResult(result) {

  const verified = result?.verified === true;

  return new Response(
    JSON.stringify({

      verified,

      resetAuthorized:false,

      message:verified
        ? "Code verified. Password reset authorization is unavailable."
        : "Invalid or expired verification code."

    }),
    {
      status:verified ? 200 : 400,

      headers:{
        "Content-Type":"application/json",
        "Cache-Control":"no-store",
        "X-Content-Type-Options":"nosniff",
        "Referrer-Policy":"no-referrer"
      }
    }
  );

}
