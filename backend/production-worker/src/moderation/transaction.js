import {
  createMigrationDatabase
} from "../migration/firestore.js";

import {
  MODERATION_CONFIG
} from "./config.js";

export async function runModerationTransaction(
  env,
  prepareWrites
) {

  if (
    env.FIREBASE_PROJECT_ID !== "wordii-chat-v2" ||
    MODERATION_CONFIG.enabled !== true ||
    env.MODERATION_ENABLED !== "true"
  ) {
    throw new Error("MODERATION_UNAVAILABLE");
  }

  if (typeof prepareWrites !== "function") {
    throw new Error("INVALID_TRANSACTION");
  }

  const database = createMigrationDatabase(env);
  const transaction = await database.begin();

  try {

    const writes = await prepareWrites(transaction);

    if (
      !Array.isArray(writes) ||
      writes.length < 2 ||
      writes.length > 10
    ) {
      throw new Error("INVALID_MODERATION_WRITES");
    }

    const root =
      "projects/wordii-chat-v2/databases/(default)/documents/";

    const names = new Set();

    for (const write of writes) {

      const name = write?.update?.name;

      if (
        typeof name !== "string" ||
        !name.startsWith(root) ||
        write.delete ||
        write.transform ||
        !write.currentDocument ||
        names.has(name)
      ) {
        throw new Error("INVALID_WRITE");
      }

      const path = name.slice(root.length);

      if (
        !/^(users|accountSafety|v2ModerationAudit|v2AccountAppeals)\/[A-Za-z0-9_-]{1,150}$/.test(path)
      ) {
        throw new Error("INVALID_DOCUMENT_PATH");
      }

      names.add(name);
    }

    const audits = writes.filter(write=>
      write.update.name.startsWith(
        root+"v2ModerationAudit/"
      )
    );

    if (
      audits.length !== 1 ||
      audits[0].currentDocument.exists !== false
    ) {
      throw new Error("AUDIT_REQUIRED");
    }

    const result = await database.commit(
      transaction,
      writes
    );

    return result;

  } catch (error) {

    await database.rollback(transaction)
      .catch(()=>{});

    throw error;
  }
}
