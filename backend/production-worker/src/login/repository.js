import {
  createUsernameResolver
} from "./resolver.js";

export function createLoginRepository({
  database,
  identityService,
  attemptStore
}) {

  const readUsername = async username => {
    return database.readDocument(
      "usernames",username
    );
  };

  const readUser = async uid => {
    return database.readDocument(
      "users",uid
    );
  };

  const readAuthAccount = async uid => {
    return identityService.lookupAccount(uid);
  };

  const resolver = createUsernameResolver({
    readUsername,
    readUser,
    readAuthAccount
  });

  return Object.freeze({

    resolveUsername:
      resolver.resolveUsername,

    readUser,

    readAuthAccount,

    async consumeLoginAttempts(options) {
      return attemptStore.consumeAtomically(
        options
      );
    }

  });
}
