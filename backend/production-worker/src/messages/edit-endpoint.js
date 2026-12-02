import {
  MESSAGE_EDIT
} from "./edit-config.js";

import {
  authenticateMessaging
} from "./auth.js";

import {
  readMessageRequest
} from "./request-body.js";

import {
  createEditDatabase
} from "./edit-database.js";

import {
  editMessage
} from "./edit-service.js";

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

export async function handleMessageEdit(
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
    !MESSAGE_EDIT.enabled ||
    !MESSAGE_EDIT.allowProductionWrites ||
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

    const result = await editMessage({

      database:createEditDatabase(env),

      authenticatedUid:identity.uid,

      body

    });

    return reply(result);

  } catch(error) {

    const code = error?.message;

    if([
      "INVALID_EDIT_REQUEST",
      "INVALID_MESSAGE_TEXT"
    ].includes(code)) {

      return reply({
        success:false,
        code:"INVALID_REQUEST"
      },400);

    }

    if(code === "EDIT_WINDOW_EXPIRED") {

      return reply({
        success:false,
        code:"EDIT_WINDOW_EXPIRED"
      },409);

    }

    if(code === "EDIT_NOT_ALLOWED") {

      return reply({
        success:false,
        code:"ACCESS_DENIED"
      },403);

    }

    const failure = getMessageError(error);

    return reply({

      success:false,

      code:failure.code,

      message:failure.message

    },failure.status);

  }

}
