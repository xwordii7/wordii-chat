export function recoveryAccepted() {

  return new Response(
    JSON.stringify({

      accepted: true,

      message:
        "If an eligible account exists, recovery instructions will be sent."

    }),
    {
      status: 202,

      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
      }
    }
  );

}
