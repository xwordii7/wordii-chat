import {
  CHAT_LIST
} from "./chat-list-config.js";

import {
  authenticateMessaging
} from "./auth.js";

import {
  readMessageRequest
} from "./request-body.js";

import {
  createChatListDatabase
} from "./chat-list-database.js";

import {
  getChatList
} from "./chat-list-service.js";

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

export async function handleChatList(request,env) {

  if(request.method !== "POST") {

    return reply({

      success:false,

      code:"METHOD_NOT_ALLOWED"

    },405);

  }

  if(
    !CHAT_LIST.enabled ||
    !CHAT_LIST.allowProductionAccess ||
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

    const result = await getChatList({

      database:createChatListDatabase(env),

      authenticatedUid:identity.uid,

      body

    });

    return reply(result);

  } catch(error) {

    if(error?.message === "INVALID_PAGE_SIZE") {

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
