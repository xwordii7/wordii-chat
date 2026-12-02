import {
  authenticateUsername
} from "./controller.js";

function reply(data,status) {
  return new Response(JSON.stringify(data),{
    status,
    headers:{
      "Content-Type":"application/json",
      "Cache-Control":"no-store",
      "X-Content-Type-Options":"nosniff"
    }
  });
}

export async function usernameLoginEndpoint(
  request,
  dependencies
) {

  if (request.method !== "POST") {
    return reply({error:"METHOD_NOT_ALLOWED"},405);
  }

  if (
    dependencies.env.USERNAME_LOGIN_ENABLED
      !== "true"
  ) {
    return reply({error:"LOGIN_DISABLED"},503);
  }

  try {

    const reader = request.body?.getReader();

    if (!reader) {
      return reply({error:"INVALID_REQUEST"},400);
    }

    const decoder = new TextDecoder();

    let size = 0;
    let raw = "";

    while (true) {
      const {done,value} = await reader.read();

      if (done) break;

      size += value.byteLength;

      if (size > 4096) {
        await reader.cancel();
        return reply({error:"INVALID_REQUEST"},413);
      }

      raw += decoder.decode(value,{stream:true});
    }

    raw += decoder.decode();

    const body = JSON.parse(raw);

    const result = await authenticateUsername({
      ...dependencies,
      body
    });

    return reply(result,200);

  } catch(error) {

    if (error.message === "RATE_LIMITED") {
      return reply({
        error:"TRY_AGAIN_LATER"
      },429);
    }

    return reply({
      error:"INVALID_CREDENTIALS"
    },401);
  }
}
