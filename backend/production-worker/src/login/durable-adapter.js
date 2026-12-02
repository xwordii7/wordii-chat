export function createDurableAttemptStore(env) {

  return {

    async consumeAtomically(options) {

      if (!env.OTP_STORE) {
        throw new Error("STORAGE_UNAVAILABLE");
      }

      const id = env.OTP_STORE.idFromName(
        "wordii-v2-login-protection"
      );

      const store = env.OTP_STORE.get(id);

      return await store.consumeLoginAttempts(
        options
      );

    }

  };

}
