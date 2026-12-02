import {
  CONSENT_STORAGE
} from "./storage-policy.js";

export function createConsentDatabase(adapter) {

  if(
    !adapter ||
    typeof adapter.runTransaction !== "function"
  ) {
    throw new Error("DATABASE_UNAVAILABLE");
  }

  function getPath(uid) {

    if(
      typeof uid !== "string" ||
      !uid ||
      uid.length > 128 ||
      uid.includes("/") ||
      uid === "." ||
      uid === ".."
    ) {
      throw new Error("INVALID_ACCOUNT");
    }

    return `${CONSENT_STORAGE.collection}/${uid}`;

  }

  return {

    async transaction(uid,operation) {

      const path = getPath(uid);

      return adapter.runTransaction(async tx=>{

        const record = await tx.read(path);

        return operation({

          record,

          create:data=>tx.create(path,data),

          update:data=>tx.update(path,data)

        });

      });

    }

  };

}
