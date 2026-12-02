import { MESSAGE_CONFIG } from "./config.js";
import { MESSAGE_ROUTES } from "./routes.js";
import { authenticateMessaging } from "./auth.js";
import { readMessageRequest } from "./request-body.js";
import { createMessageDatabase } from "./database.js";
import { sendTextMessage } from "./send.js";
import { getMessageError } from "./errors.js";

function reply(data,status=200) {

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

export async function handleMessageSend(
  request,
  env
) {

  if(request.method !== "POST") {

    return reply({

      success:false,

      code:"METHOD_NOT_ALLOWED"

    },405);

  }

  if(
    !MESSAGE_CONFIG.enabled ||
    !MESSAGE_ROUTES.enabled ||
    env.MESSAGING_ENABLED !== "true"
  ) {

    return reply({

      success:false,

      code:"SERVICE_UNAVAILABLE"

    },503);

  }

  try {

    const identity =
      await authenticateMessaging(
        request,env
      );

    const body =
      await readMessageRequest(request);

    const database =
      createMessageDatabase(env);

    const result = await sendTextMessage({

      database,

      authenticatedUid:identity.uid,

      body

    });

    return reply(

      result,

      result.duplicate ? 200 : 201

    );

  } catch(error) {

    const failure = getMessageError(error);

    return reply({

      success:false,

      code:failure.code,

      message:failure.message

    },failure.status);

  }

}
