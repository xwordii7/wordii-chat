import {
  RECOVERY_POLICY
} from "./policy.js";

import {
  RECOVERY_DELIVERY
} from "./delivery-config.js";

import {
  createRecoveryServices
} from "./services.js";

import {
  deliverRecoveryChallenge
} from "./email-controller.js";

export async function processRecoveryRequest(
  env,body
) {

  if (
    !RECOVERY_POLICY.enabled ||
    !RECOVERY_DELIVERY.emailEnabled ||
    env.PASSWORD_RECOVERY_ENABLED !== "true" ||
    env.RECOVERY_EMAIL_ENABLED !== "true"
  ) {
    return;
  }

  if(body?.method !== "email") {
    return;
  }

  const services = createRecoveryServices(env);

  const account = await services.resolver(body);

  if(!account) {
    return;
  }

  // Dedicated test account restriction.
  if (
    !env.OTP_TEST_UID ||
    account.uid !== env.OTP_TEST_UID
  ) {
    return;
  }

  const store = await services.getAccountStore(
    account.uid
  );

  return await deliverRecoveryChallenge(
    env,store,account
  );

}
