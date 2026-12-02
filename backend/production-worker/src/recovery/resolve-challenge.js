import {
  getChallengeDirectory
} from "./directory-binding.js";

import {
  getRecoveryStore
} from "./binding.js";

export async function resolveRecoveryChallenge(
  env,challengeId
) {

  if(
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    typeof challengeId !== "string" ||
    !/^[a-f0-9]{64}$/.test(challengeId)
  ) {
    return null;
  }

  const directory =
    await getChallengeDirectory(
      env,challengeId
    );

  const accountKey =
    await directory.resolveChallengeRoute();

  if(!accountKey) {
    return null;
  }

  return getRecoveryStore(env,accountKey);

}
