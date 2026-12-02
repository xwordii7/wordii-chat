import {
  createRecoveryClientKey
} from "./client-key.js";

export async function authorizeRecoveryClient(
  env,request,action
) {

  if (
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    !env.RECOVERY_STORE
  ) {
    return false;
  }

  try {

    const key = await createRecoveryClientKey(
      env,request
    );

    const id = env.RECOVERY_STORE.idFromName(
      "recovery-client:" + key
    );

    const store = env.RECOVERY_STORE.get(id);

    const result =
      await store.reserveClientRequest(action);

    return result.allowed === true;

  } catch {

    return false;

  }

}
