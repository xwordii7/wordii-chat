import {
  authenticateMessaging
} from "../messages/auth.js";

import {
  readMessageRequest
} from "../messages/request-body.js";

import {
  createBlockDatabase
} from "./block-database.js";

import {
  updateAccountBlock
} from "./block-service.js";

export async function handleBlockUpdate(request,env) {

  if(request.method !== "POST") {
    return {
      status:405,
      body:{success:false,error:"METHOD_NOT_ALLOWED"}
    };
  }

  if(env.V2_BLOCK_ENABLED !== "true") {
    return {
      status:503,
      body:{success:false,error:"BLOCK_DISABLED"}
    };
  }

  try {

    const identity = await authenticateMessaging(
      request,env
    );

    const body = await readMessageRequest(request);

    const database = createBlockDatabase(env);

    const result = await updateAccountBlock({
      database,
      authenticatedUid:identity.uid,
      targetUid:body.targetUid,
      blocked:body.blocked
    });

    return {
      status:200,
      body:result
    };

  } catch {

    return {
      status:403,
      body:{
        success:false,
        error:"BLOCK_REQUEST_DENIED"
      }
    };
  }
}
