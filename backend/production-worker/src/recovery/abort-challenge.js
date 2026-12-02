import {
  getChallengeDirectory
} from "./directory-binding.js";

export async function abortRecoveryChallenge(
  env,store,challengeId
) {

  const results = await Promise.allSettled([

    store.cancelChallenge(challengeId),

    (async()=>{

      const directory =
        await getChallengeDirectory(
          env,challengeId
        );

      return directory.removeChallengeRoute();

    })()

  ]);

  return {
    cleanupCompleted:results.every(
      result =>
        result.status === "fulfilled" &&
        result.value?.ok === true
    )
  };

}
