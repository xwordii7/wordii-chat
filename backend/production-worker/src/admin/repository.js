import {
  readTransactionDocument
} from "../messages/reader.js";

function validateUid(uid) {
  if (
    typeof uid !== "string" ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(uid) ||
    /^__.*__$/.test(uid)
  ) {
    throw new Error("INVALID_UID");
  }

  return uid;
}

export function createAdminRepository(
  env,
  transaction
) {

  if (
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    !transaction
  ) {
    throw new Error("ADMIN_DATABASE_UNAVAILABLE");
  }

  return Object.freeze({

    async readUser(uid) {

      validateUid(uid);

      const account = await readTransactionDocument(
        env,
        `users/${uid}`,
        transaction
      );

      if (!account) return null;

      if (
        account.uid !== uid
      ) {
        throw new Error("ACCOUNT_MISMATCH");
      }

      return {
        ...account,
        uid
      };
    },

    async readAdminGrant(uid) {

      validateUid(uid);

      const grant = await readTransactionDocument(
        env,
        `v2AdminGrants/${uid}`,
        transaction
      );

      if (!grant) return null;

      if (
        grant.uid !== uid ||
        grant.enabled !== true ||
        !["admin","pre_admin"].includes(grant.role) ||
        !Array.isArray(grant.permissions)
      ) {
        throw new Error("ADMIN_GRANT_INVALID");
      }

      return grant;
    }

  });
}
