import {
  RECEIPT_READ
} from "./receipt-read-config.js";

import {
  authenticateMessaging
} from "./auth.js";

import {
  readMessageRequest
} from "./request-body.js";

import {
  createReceiptReadDatabase
} from "./receipt-read-database.js";

import {
  getMessageReceipts
} from "./receipt-read-service.js";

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
        "Cache-Control":"no-store",
        "X-Content-Type-Options":"nosniff"
      }
    }
  );

}

export async function handleReceiptRead(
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
    !RECEIPT_READ.enabled ||
    !RECEIPT_READ.allowProductionAccess ||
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

    const result = await getMessageReceipts({

      database:createReceiptReadDatabase(env),

      authenticatedUid:identity.uid,

      body

    });

    return reply(result);

  } catch(error) {

    if(
      error?.message ===
      "INVALID_RECEIPT_REQUEST"
    ) {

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
