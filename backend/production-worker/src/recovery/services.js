import {
  createRecoveryIdentityService
} from "./firebase-lookup.js";

import {
  createRecoveryResolver
} from "./resolver.js";

import {
  createRecoveryAccountKey
} from "./account-key.js";

import {
  getRecoveryStore
} from "./binding.js";

export function createRecoveryServices(env) {

  const identityService =
    createRecoveryIdentityService(env);

  const resolver =
    createRecoveryResolver(identityService);

  return {

    resolver,

    async getAccountStore(uid) {

      const key = await createRecoveryAccountKey(
        env,uid
      );

      return getRecoveryStore(env,key);

    }

  };

}
