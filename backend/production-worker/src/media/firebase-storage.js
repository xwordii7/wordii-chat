import { getAccessToken } from "../firebase.js";
import { MEDIA_CONFIG } from "./config.js";

export function createFirebaseStorageProvider(env) {

  if(
    !MEDIA_CONFIG.enabled ||
    !MEDIA_CONFIG.allowProductionWrites
  ) {

    throw new Error("MEDIA_DISABLED");

  }

  if(env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    throw new Error("INVALID_PROJECT");
  }

  const bucket = env.V2_MEDIA_BUCKET;

  if(![
    "wordii-chat-v2.firebasestorage.app",
    "wordii-chat-v2.appspot.com"
  ].includes(bucket)) {
    throw new Error("INVALID_MEDIA_BUCKET");
  }

  if(
    typeof bucket !== "string" ||
    !/^[a-z0-9][a-z0-9._-]{2,221}$/.test(bucket)
  ) {

    throw new Error("MEDIA_BUCKET_UNAVAILABLE");

  }

  async function request(url,options={}) {

    const token = await getAccessToken(
      env,
      "https://www.googleapis.com/auth/devstorage.read_write"
    );

    const headers = new Headers(options.headers);

    headers.set("Authorization","Bearer "+token);

    return fetch(url,{

      ...options,

      headers,

      redirect:"error",

      signal:AbortSignal.timeout(120000)

    });

  }

  function objectUrl(path) {

    return "https://storage.googleapis.com/storage/v1/b/"+
      encodeURIComponent(bucket)+"/o/"+
      encodeURIComponent(path);

  }

  return {

    async putPrivate({

      path,

      bytes,

      contentType,

      createOnly,

      publicAccess

    }) {

      if(createOnly !== true || publicAccess !== false) {

        throw new Error("INVALID_STORAGE_POLICY");

      }

      const url = new URL(
        "https://storage.googleapis.com/upload/storage/v1/b/"+
        encodeURIComponent(bucket)+"/o"
      );

      url.searchParams.set("uploadType","media");

      url.searchParams.set("name",path);

      url.searchParams.set("ifGenerationMatch","0");

      const response = await request(url,{

        method:"POST",

        headers:{"Content-Type":contentType},

        body:bytes

      });

      if(!response.ok) {

        throw new Error("STORAGE_UPLOAD_FAILED");

      }

    },

    async statPrivate(path) {

      const response = await request(objectUrl(path));

      if(!response.ok) {

        throw new Error("STORAGE_METADATA_FAILED");

      }

      const data = await response.json();

      return {

        size:Number(data.size),

        contentType:data.contentType,

        generation:data.generation,

        // Privacy must be verified separately.
        publicAccess:null

      };

    },

    async deletePrivate(path) {

      // Disabled until generation-safe cleanup is ready.
      throw new Error("CLEANUP_DISABLED");

    }

  };

}
