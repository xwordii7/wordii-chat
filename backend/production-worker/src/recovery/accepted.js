export function acceptedRecoveryRequest() {

  return new Response(
    JSON.stringify({

      accepted:true,

      message:
        "If an eligible account exists, recovery instructions will be sent to its verified recovery channel."

    }),

    {
      status:202,

      headers:{
        "Content-Type":"application/json",
        "Cache-Control":"no-store"
      }
    }
  );

}
