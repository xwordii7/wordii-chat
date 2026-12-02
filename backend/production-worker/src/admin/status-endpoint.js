import {
  createMigrationDatabase
} from "../migration/firestore.js";

import {
  createAdminRepository
} from "./repository.js";

import {
  authorizeModeration
} from "../moderation/authorization.js";

import {
  MODERATION_CONFIG
} from "../moderation/config.js";

function reply(status,data) {
  return new Response(JSON.stringify(data),{
    status,
    headers:{
      "Content-Type":"application/json",
      "Cache-Control":"no-store"
    }
  });
}

export async function handleAdminStatus(request,env) {

  if (request.method !== "POST") {
    return reply(405,{ok:false});
  }

  if (
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.MODERATION_ENABLED !== "true" ||
    MODERATION_CONFIG.allowProductionWrites !== true ||
    MODERATION_CONFIG.enabled !== true
  ) {
    return reply(503,{
      ok:false,
      code:"MODERATION_UNAVAILABLE"
    });
  }

  let database;
  let transaction;

  try {

    database = createMigrationDatabase(env);
    transaction = await database.begin();

    const repository = createAdminRepository(
      env,transaction
    );

    const admin = await authorizeModeration({
      request,
      env,
      transaction,
      repository,
      permission:"review_reports"
    });

    return reply(200,{
      ok:true,
      adminUid:admin.uid,
      role:admin.role
    });

  } catch {

    return reply(403,{
      ok:false,
      code:"ADMIN_ACCESS_DENIED"
    });

  } finally {

    if (database && transaction) {
      await database.rollback(transaction)
        .catch(()=>{});
    }
  }
}
