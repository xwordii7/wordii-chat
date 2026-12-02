import { MEDIA_CONFIG } from "./config.js";

import {
  authenticateMessaging
} from "../messages/auth.js";

import {
  readMessageRequest
} from "../messages/request-body.js";

import {
  createMediaFirestoreAdapter
} from "./firestore-adapter.js";

import {
  initializeMediaUpload
} from "./init-service.js";

export async function handleMediaInit(request,env) {

  const reply = (body,status)=>Response.json(

    body,

    {

      status,

      headers:{"Cache-Control":"no-store"}

    }

  );

  if(request.method !== "POST") {

    return reply({success:false},405);

  }

  if(
    !MEDIA_CONFIG.enabled ||
    !MEDIA_CONFIG.allowProductionWrites
  ) {

    return reply({

      success:false,

      error:"MEDIA_DISABLED"

    },503);

  }

  try {

    const identity =
      await authenticateMessaging(request,env);

    const body = await readMessageRequest(request);

    const result = await initializeMediaUpload({

      adapter:createMediaFirestoreAdapter(env),

      authenticatedUid:identity.uid,

      body

    });

    return reply(result,200);

  } catch {

    return reply({

      success:false,

      error:"MEDIA_REQUEST_REJECTED"

    },403);

  }

}
