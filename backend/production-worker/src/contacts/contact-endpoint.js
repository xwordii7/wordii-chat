import { CONTACT_CONFIG } from "./config.js";
import { authenticateMessaging } from "../messages/auth.js";
import { readMessageRequest } from "../messages/request-body.js";
import { createContactRuntime } from "./contact-runtime.js";

export async function handleContactOperation(
  request,
  env,
  operation
) {

  const reply = (body,status)=>Response.json(body,{
    status,
    headers:{"Cache-Control":"no-store"}
  });

  if(request.method !== "POST") {
    return reply({success:false},405);
  }

  if(
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.CONTACTS_ENABLED !== "true" ||
    !CONTACT_CONFIG.enabled ||
    !CONTACT_CONFIG.allowProductionWrites
  ) {
    return reply({
      success:false,
      error:"CONTACTS_UNAVAILABLE"
    },503);
  }

  if(!["search","request","inbox"].includes(operation)) {
    return reply({success:false},400);
  }

  let identity;

  try {
    identity = await authenticateMessaging(request,env);
  } catch {
    return reply({success:false},401);
  }

  try {

    const body = await readMessageRequest(request);
    const runtime = createContactRuntime(env);

    const result = await runtime[operation](
      identity.uid,
      body
    );

    if(result?.success !== true) {
      throw new Error("INVALID_RESULT");
    }

    return reply(result,200);

  } catch(error) {

    const code = error?.message;

    if([
      "SEARCH_RATE_LIMIT",
      "SEARCH_COOLDOWN",
      "CONTACT_RATE_LIMIT",
      "REQUEST_COOLDOWN"
    ].includes(code)) {

      return reply({
        success:false,
        error:"RATE_LIMITED"
      },429);
    }

    return reply({
      success:false,
      error:"CONTACT_OPERATION_UNAVAILABLE"
    },403);
  }
}
