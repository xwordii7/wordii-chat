import {
  MESSAGE_ACTIONS
} from "./message-actions-config.js";

import {
  authenticateMessaging
} from "./auth.js";

import {
  readMessageRequest
} from "./request-body.js";

import {
  createMessageActionDatabase
} from "./message-action-database.js";

import {
  applyMessageAction
} from "./message-action-service.js";

export async function handleMessageAction(request,env) {

  function reply(body,status=200) {

    return new Response(JSON.stringify(body),{

      status,

      headers:{

        "Content-Type":"application/json",

        "Cache-Control":"no-store"

      }

    });

  }

  if(request.method !== "POST") {

    return reply({success:false},405);

  }

  if(
    !MESSAGE_ACTIONS.enabled ||
    !MESSAGE_ACTIONS.allowProductionWrites
  ) {

    return reply({

      success:false,

      error:"MESSAGING_DISABLED"

    },503);

  }

  try {

    const identity =
      await authenticateMessaging(request,env);

    if(!identity?.uid) {

      return reply({success:false},401);

    }

    const body = await readMessageRequest(request);

    const result = await applyMessageAction({

      database:createMessageActionDatabase(env),

      authenticatedUid:identity.uid,

      body

    });

    return reply(result);

  } catch(error) {

    const statuses = {

      UNAUTHORIZED:401,

      ACCESS_DENIED:403,

      INVALID_REQUEST:400,

      MESSAGING_DISABLED:503

    };

    const status = statuses[error.message] || 503;

    return reply({

      success:false,

      error:status === 503
        ? "ACTION_UNAVAILABLE"
        : error.message

    },status);

  }

}
