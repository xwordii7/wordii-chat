export async function cleanupChallengeRoute(storage) {

  return storage.transaction(async tx=>{

    const route = await tx.get(
      "challenge-route"
    );

    if(
      route &&
      route.expiresAt <= Date.now()
    ) {

      await tx.delete("challenge-route");

      return true;

    }

    return false;

  });

}
