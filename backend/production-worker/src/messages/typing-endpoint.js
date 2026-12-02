import {
  MESSAGE_TYPING
} from "./typing-config.js";

import {
  authenticateMessaging
} from "./auth.js";

import {
  readMessageRequest
} from "./request-body.js";

import {
  createTypingDatabase
} from "./typing-database.js";

import {
  updateTyping,
  readTyping
} from "./typing-service.js";

import {
  getMessageError
} from "./errors.js";

function reply(data,status=200) {

  return new Response(
    JSON.stringify(data),
    {
      status,
      headers:{
        "Content-Type":"application/json",
        "Cache-Control":"no-store"
      }
    }
  );

}

export async function handleTyping(
  request,
  env,
  mode
) {

  if(request.method !== "POST") {

    return reply({
      success:false,
      code:"METHOD_NOT_ALLOWED"
    },405);

  }

  if(
    !MESSAGE_TYPING.enabled ||
    !MESSAGE_TYPING.allowProductionWrites ||
    env.MESSAGING_ENABLED !== "true"
  ) {

    return reply({
      success:false,
      code:"SERVICE_UNAVAILABLE"
    },503);

  }

  try {

    const identity =
      await authenticateMessaging(request,env);

    const body =
      await readMessageRequest(request);

    const database =
      createTypingDatabase(env);

    let result;

    if(mode === "update") {

      result = await updateTyping({

        database,

        authenticatedUid:identity.uid,

        body

      });

    } else if(mode === "read") {

      result = await readTyping({

        database,

        authenticatedUid:identity.uid,

        chatId:body.chatId

      });

    } else {

      throw new Error("INVALID_TYPING_REQUEST");

    }

    return reply(result);

  } catch(error) {

    if(error?.message === "INVALID_TYPING_REQUEST") {

      return reply({
        success:false,
        code:"INVALID_REQUEST"
      },400);

    }

    const failure = getMessageError(error);

    return reply({

      success:false,

      code:failure.code,

      message:failure.message

    },failure.status);

  }

}
