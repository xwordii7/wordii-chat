import {
  buildRevokedConsent
} from "./revocation.js";

export async function revokeConsentTransaction({
  database,
  accountUid,
  guardianIdentity
}) {

  if(
    !guardianIdentity?.uid ||
    guardianIdentity.emailVerified !== true
  ) {
    throw new Error("UNAUTHORIZED");
  }

  return database.transaction(
    accountUid,
    async tx=>{

      const record = buildRevokedConsent(
        tx.record,
        guardianIdentity
      );

      await tx.update(record);

      return {
        status:"REVOKED",
        activationAllowed:false
      };

    }
  );

}
