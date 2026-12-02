import { RECOVERY_CONFIG } from "./config.js";

export function createRecoveryStorage(storage) {

  return {

    async getState() {
      return await storage.get("password-recovery") || null;
    },

    async clearExpired() {

      return storage.transaction(async tx => {

        const state = await tx.get(
          "password-recovery"
        );

        if (!state) return false;

        if (state.expiresAt <= Date.now()) {

          await tx.delete("password-recovery");

          return true;

        }

        return false;

      });

    },

    async getRemainingTime() {

      const state = await storage.get(
        "password-recovery"
      );

      if (!state) return 0;

      return Math.max(
        0,
        state.expiresAt - Date.now()
      );

    },

    async invalidate() {

      await storage.delete(
        "password-recovery"
      );

    }

  };

}
