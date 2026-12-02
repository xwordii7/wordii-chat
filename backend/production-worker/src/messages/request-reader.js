import {
  requestPath,
  rateLimitPath
} from "./request-paths.js";

import {
  readTransactionDocument
} from "./reader.js";

export function createRequestReader(
  env,
  transaction
) {

  return {

    async readRequest(key) {

      return readTransactionDocument(

        env,

        requestPath(key),

        transaction

      );

    },

    async readRateLimit(uid) {

      const path = await rateLimitPath(uid);

      const record =
        await readTransactionDocument(

          env,

          path,

          transaction

        );

      if(!record) {
        return [];
      }

      if(
        record.uid !== uid ||
        !Array.isArray(record.history)
      ) {
        throw new Error("INVALID_RATE_RECORD");
      }

      return record.history;

    }

  };

}
