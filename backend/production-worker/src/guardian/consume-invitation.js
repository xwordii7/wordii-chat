import {
  validateInvitation
} from "./invitation-guard.js";

export async function consumeInvitation({
  database,
  invitationId,
  token,
  guardianIdentity
}) {

  if(
    !guardianIdentity?.uid ||
    guardianIdentity.emailVerified !== true
  ) {
    throw new Error("UNAUTHORIZED");
  }

  if(
    typeof invitationId !== "string" ||
    !/^[a-f0-9]{64}$/.test(invitationId)
  ) {
    throw new Error("INVALID_INVITATION");
  }

  return database.runTransaction(async tx=>{

    const invitation =
      await tx.readInvitation(invitationId);

    if(!invitation) {
      throw new Error("INVALID_INVITATION");
    }

    const record = await tx.readConsent(
      invitation.accountUid
    );

    if(
      guardianIdentity.uid === invitation.accountUid ||
      invitation.guardianUid !== guardianIdentity.uid
    ) {
      throw new Error("UNAUTHORIZED");
    }

    const valid = await validateInvitation(
      invitation,
      token,
      record
    );

    if(!valid) {
      throw new Error("INVALID_INVITATION");
    }

    await tx.updateInvitation(invitationId,{

      status:"CONSUMED",

      consumed:true,

      consumedAt:Date.now(),

      tokenHash:null

    });

    return {

      status:"VERIFICATION_REQUIRED",

      activationAllowed:false

    };

  });

}
