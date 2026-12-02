import {
  DIRECT_CHAT
} from "./direct-chat-config.js";

import {
  authenticateMessaging
} from "./auth.js";

import {
  readMessageRequest
} from "./request-body.js";

import {
  createDirectChatDatabase
} from "./direct-chat-database.js";

import {
  openDirectChat
} from "./direct-chat-service.js";

import {
  getMessageError
} from "./errors.js";

function reply(data,status=200) {

  return new Response(JSON.stringify(data),{

    status,

    headers:{
      "Content-Type":"application/json",
      "Cache-Control":"no-store"
    }

  });

}

export async function handleDirectChat(request,env) {

  if(request.method !== "POST") {

    return reply({
      success:false,
      code:"METHOD_NOT_ALLOWED"
    },405);

  }

  if(
    !DIRECT_CHAT.enabled ||
    !DIRECT_CHAT.allowProductionWrites ||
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

    const result = await openDirectChat({

      database:createDirectChatDatabase(env),

      authenticatedUid:identity.uid,

      body

    });

    return reply(result);

  } catch(error) {

    if(error?.message === "INVALID_CHAT_MEMBERS") {

      return reply({
        success:false,
        code:"INVALID_REQUEST"
      },400);

    }

    const failure = getMessageError(error);

    return reply({

      success:false,

      code:failure.code

    },failure.status);

  }

}
