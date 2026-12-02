import {
  accountSafetyPath
} from "./paths.js";

import {
  readTransactionDocument
} from "./reader.js";

export function createSafetyReader(
  env,
  transaction
) {

  return {

    async readSafetyContext(uid) {

      const account =
        await readTransactionDocument(

          env,

          accountSafetyPath(uid),

          transaction

        );

      if(
        !account ||
        account.uid !== uid ||
        account.eligible !== true ||
        account.suspended !== false ||
        account.disabled === true ||
        account.deleted === true ||
        account.adultVerified !== true ||
        account.ageGroup !== "adult" ||
        !Number.isSafeInteger(account.validUntil) ||
        account.validUntil <= Date.now()
      ) {
        throw new Error("ACCOUNT_UNAVAILABLE");
      }

      return account;

    }

  };

}
