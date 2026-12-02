export function guardianResponse(
  data,status = 200
) {

  return new Response(
    JSON.stringify(data),
    {

      status,

      headers:{

        "Content-Type":"application/json",

        "Cache-Control":"no-store",

        "X-Content-Type-Options":"nosniff"

      }

    }
  );

}

export function guardianUnavailable() {

  return guardianResponse({

    success:false,

    code:"SERVICE_UNAVAILABLE",

    activationAllowed:false

  },503);

}
