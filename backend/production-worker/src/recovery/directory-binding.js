import {
  createChallengeKey
} from "./challenge-key.js";

export async function getChallengeDirectory(
  env,challengeId
) {

  if (
    env.PASSWORD_RECOVERY_ENABLED !== "true"
  ) {
    throw new Error("RECOVERY_DISABLED");
  }

  const key = await createChallengeKey(
    env,challengeId
  );

  const id = env.RECOVERY_STORE.idFromName(
    "recovery-directory:"+key
  );

  return env.RECOVERY_STORE.get(id);

}
