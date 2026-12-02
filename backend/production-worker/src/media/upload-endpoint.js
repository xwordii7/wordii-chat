import { MEDIA_CONFIG } from "./config.js";

import {
  authenticateMessaging
} from "../messages/auth.js";

import {
  createMediaFirestoreAdapter
} from "./firestore-adapter.js";

import {
  createMediaDatabase
} from "./database.js";

import {
  createR2StorageProvider
} from "./r2-storage.js";

import {
  createPrivateMediaStorage
} from "./storage-adapter.js";

import {
  receiveMediaUpload
} from "./upload-service.js";

export async function handleMediaUpload(request,env) {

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

    !MEDIA_CONFIG.allowProductionWrites ||

    env.MEDIA_ENABLED !== "true"

  ) {

    return reply({

      success:false,

      error:"MEDIA_DISABLED"

    },503);

  }

  // Keep uploads blocked until bucket privacy,
  // moderation and cleanup are implemented.

  if (
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    env.V2_MEDIA_PRIVACY_VERIFIED !== "true" ||
    env.MEDIA_MODERATION_READY !== "true" ||
    env.MEDIA_CLEANUP_READY !== "true" ||
    !env.V2_MEDIA
  ) {
    return reply({
      success:false,
      error:"MEDIA_SECURITY_NOT_READY"
    },503);
  }

  try {
    const identity = await authenticateMessaging(
      request,env
    );

    const adapter = createMediaFirestoreAdapter(env);
    const database = createMediaDatabase(adapter);

    const storage = createPrivateMediaStorage(
      createR2StorageProvider(env)
    );

    const result = await receiveMediaUpload({
      request,
      authenticatedUid:identity.uid,
      database,
      storage
    });

    return reply(result,200);

  } catch {
    return reply({
      success:false,
      error:"MEDIA_UPLOAD_REJECTED"
    },403);
  }

}
