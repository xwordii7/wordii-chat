import { MEDIA_CONFIG } from "./config.js";

export function createPrivateMediaStorage(provider) {

  if(!MEDIA_CONFIG.enabled ||
     !MEDIA_CONFIG.allowProductionWrites) {

    throw new Error("MEDIA_DISABLED");

  }

  if(!provider ||
     typeof provider.putPrivate !== "function" ||
     typeof provider.deletePrivate !== "function" ||
     typeof provider.statPrivate !== "function") {

    throw new Error("STORAGE_UNAVAILABLE");

  }

  function validatePath(path) {

    if(typeof path !== "string" ||
       !/^v2-private-media\/dm_[a-f0-9]{64}\/[a-zA-Z0-9_-]{1,128}\/[a-f0-9-]{36}$/.test(path)) {

      throw new Error("INVALID_STORAGE_PATH");

    }

  }

  return {

    async save(record,bytes) {

      validatePath(record.storagePath);

      if(!(bytes instanceof Uint8Array) ||
         bytes.byteLength !== record.size) {

        throw new Error("INVALID_MEDIA");

      }

      await provider.putPrivate({

        path:record.storagePath,

        bytes,

        contentType:record.mimeType,

        createOnly:true,

        publicAccess:false

      });

      const metadata = await provider.statPrivate(
        record.storagePath
      );

      if(!metadata ||
         metadata.size !== record.size ||
         metadata.contentType !== record.mimeType ||
         metadata.publicAccess !== false) {

        throw new Error("STORAGE_VERIFICATION_FAILED");

      }

      return {

        storageVerified:true,

        size:metadata.size

      };

    },

    async remove(path) {

      validatePath(path);

      await provider.deletePrivate(path);

    }

  };

}
