import {
  getUsernameKey
} from "./username-key.js";

export function createUsernameResolver({
  readUsername,
  readUser,
  readAuthAccount
}) {

  return {

    async resolveUsername(username) {

      const key = getUsernameKey(username);

      const mapping = await readUsername(key);

      if(
        typeof mapping?.uid !== "string" ||
        !mapping.uid
      ) {
        return null;
      }

      const uid = mapping.uid;

      const profile = await readUser(uid);

      if(
        !profile ||
        profile.suspended === true ||
        profile.disabled === true ||
        profile.deleted === true
      ) {
        return null;
      }

      const storedKey = String(
        profile.usernameKey || ""
      ).trim().toLowerCase();

      if(storedKey && storedKey !== key) {
        return null;
      }

      try {

        if(getUsernameKey(profile.username) !== key) {
          return null;
        }

      } catch {

        return null;

      }

      const account = await readAuthAccount(uid);

      if(
        !account ||
        account.localId !== uid ||
        account.disabled === true ||
        account.deleted === true ||
        account.mfaInfo?.length ||
        account.emailVerified !== true ||
        !account.email
      ) {
        return null;
      }

      if(
        account.email.toLowerCase()
          .endsWith("@wordii-chat.web.app")
      ) {
        return null;
      }

      return {
        uid,
        email:account.email
      };

    }

  };

}
