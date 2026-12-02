import { CONTACT_CONFIG } from "./config.js";
import { authenticateMessaging } from "../messages/auth.js";
import { createInboxDatabase } from "./inbox-database.js";
import { loadContactInbox } from "./inbox-service.js";

export async function handleContactInbox(request,env) {

  if(request.method !== "POST") {
    return {
      status:405,
      body:{success:false}
    };
  }

  if(
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.CONTACTS_ENABLED !== "true" ||
    !CONTACT_CONFIG.enabled
  ) {
    return {
      status:503,
      body:{
        success:false,
        error:"CONTACTS_UNAVAILABLE"
      }
    };
  }

  try {

    const identity = await authenticateMessaging(
      request,env
    );

    const result = await loadContactInbox({
      database:createInboxDatabase(env),
      authenticatedUid:identity.uid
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
        error:"INBOX_UNAVAILABLE"
      }
    };
  }
}
