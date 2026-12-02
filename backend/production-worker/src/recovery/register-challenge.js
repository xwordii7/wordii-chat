import {
  getChallengeDirectory
} from "./directory-binding.js";

import {
  createRecoveryAccountKey
} from "./account-key.js";

export async function registerRecoveryChallenge(
  env,uid,challenge
) {

  if (
    env.PASSWORD_RECOVERY_ENABLED !== "true"
  ) {
    throw new Error("RECOVERY_DISABLED");
  }

  const accountKey =
    await createRecoveryAccountKey(env,uid);

  const directory =
    await getChallengeDirectory(
      env,challenge.challengeId
    );

  const registered =
    await directory.registerChallengeRoute(
      accountKey,
      challenge.expiresAt
    );

  if(!registered) {
    throw new Error("CHALLENGE_REGISTRATION_FAILED");
  }

  return true;

}
