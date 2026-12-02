export function createR2StorageProvider(env) {
  if (env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    throw new Error("INVALID_PROJECT");
  }

  const bucket = env.V2_MEDIA;

  if (!bucket ||
      typeof bucket.put !== "function" ||
      typeof bucket.head !== "function") {
    throw new Error("STORAGE_UNAVAILABLE");
  }

  function validate(path) {
    if (!/^v2-private-media\/dm_[a-f0-9]{64}\/[A-Za-z0-9_-]{1,128}\/[a-f0-9-]{36}$/.test(path)) {
      throw new Error("INVALID_STORAGE_PATH");
    }
  }

  return {
    async putPrivate({
      path,bytes,contentType,
      createOnly,publicAccess
    }) {
      validate(path);

      if (createOnly !== true ||
          publicAccess !== false ||
          env.V2_MEDIA_PRIVACY_VERIFIED !== "true") {
        throw new Error("STORAGE_POLICY_DENIED");
      }

      const result = await bucket.put(path,bytes,{
        onlyIf:{etagDoesNotMatch:"*"},
        httpMetadata:{contentType}
      });

      if (!result) {
        throw new Error("STORAGE_WRITE_FAILED");
      }
    },

    async statPrivate(path) {
      validate(path);

      const object = await bucket.head(path);

      if (!object) {
        throw new Error("MEDIA_NOT_FOUND");
      }

      return {
        size:object.size,
        contentType:object.httpMetadata?.contentType,
        generation:object.version,
        publicAccess:
          env.V2_MEDIA_PRIVACY_VERIFIED === "true"
          ? false : null
      };
    },

    async deletePrivate() {
      throw new Error("CLEANUP_NOT_READY");
    }
  };
}
