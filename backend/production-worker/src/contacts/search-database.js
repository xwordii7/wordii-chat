import { CONTACT_CONFIG } from "./config.js";

import {
  createMigrationDatabase
} from "../migration/firestore.js";

import {
  readTransactionDocument
} from "../messages/reader.js";

import {
  createSafetyReader
} from "../messages/safety-reader.js";

import {
  createRelationshipReader
} from "../messages/relationship-reader.js";

export function createSearchDatabase(env) {

  if(
    !CONTACT_CONFIG.enabled ||
    env.CONTACTS_ENABLED !== "true"
  ) {
    throw new Error("CONTACTS_DISABLED");
  }

  const database = createMigrationDatabase(env);

  return {

    async runReadTransaction(operation) {

      const transaction = await database.begin();

      try {

        return await operation({

          ...createSafetyReader(env,transaction),

          ...createRelationshipReader(env,transaction),

          readUsername(key) {

            if(!/^[a-z0-9_.-]{3,24}$/.test(key)) {

              throw new Error("INVALID_USERNAME");

            }

            return readTransactionDocument(
              env,
              `usernames/${key}`,
              transaction
            );

          },

          readProfile(uid) {

            if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) {

              throw new Error("INVALID_USER");

            }

            return readTransactionDocument(
              env,
              `users/${uid}`,
              transaction
            );

          }

        });

      } finally {

        await database.rollback(transaction);

      }

    }

  };

}
