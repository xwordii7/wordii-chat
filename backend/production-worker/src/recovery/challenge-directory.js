export function createChallengeDirectory(storage) {

  return {

    async register(accountKey,expiresAt) {

      if(
        !/^[a-f0-9]{64}$/.test(accountKey) ||
        !Number.isFinite(expiresAt) ||
        expiresAt <= Date.now() ||
        expiresAt > Date.now()+300000
      ) {
        throw new Error("INVALID_CHALLENGE");
      }

      return storage.transaction(async tx=>{

        const existing = await tx.get(
          "challenge-route"
        );

        if(existing) {
          return false;
        }

        await tx.put("challenge-route",{
          accountKey,
          expiresAt
        });

        return true;

      });

    },

    async resolve() {

      const route = await storage.get(
        "challenge-route"
      );

      if(
        !route ||
        route.expiresAt <= Date.now()
      ) {
        return null;
      }

      return route.accountKey;

    },

    async remove() {

      await storage.delete(
        "challenge-route"
      );

    }

  };

}
