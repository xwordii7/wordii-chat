import {
  getFirebaseUser
} from "../firebase.js";

export function createFirebaseIdentityService(env) {

  return {

    async lookupAccount(uid) {

      if (
        typeof uid !== "string" ||
        !uid ||
        uid.length > 128
      ) {
        return null;
      }

      return await getFirebaseUser(env,uid);

    }

  };

}
