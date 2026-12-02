import { MEDIA_CONFIG } from "./config.js";
import { validateMediaRequest } from "./validation.js";
import { authorizeMediaUpload } from "./access.js";
import { createMediaStoragePath } from "./storage-path.js";

export async function prepareMediaUpload({

  transaction,

  authenticatedUid,

  body

}) {

  if(
    !MEDIA_CONFIG.enabled ||
    !MEDIA_CONFIG.allowProductionWrites
  ) {

    throw new Error("MEDIA_DISABLED");

  }

  if(!authenticatedUid) {

    throw new Error("UNAUTHORIZED");

  }

  const request = validateMediaRequest(body);

  const access = await authorizeMediaUpload({

    transaction,

    authenticatedUid,

    chatId:request.chatId

  });

  const storage = createMediaStoragePath({

    chatId:request.chatId,

    ownerUid:authenticatedUid

  });

  return {

    ...request,

    ...access,

    ...storage,

    status:"PENDING_UPLOAD",

    moderationStatus:"PENDING",

    expiresAt:Date.now()+300000,

    publicAccess:false,

    downloadable:false

  };

}
