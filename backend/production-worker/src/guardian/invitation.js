import {
  createInvitationToken,
  hashInvitationToken
} from "./invitation-token.js";

export async function createGuardianInvitation(
  record
) {

  const now = Date.now();

  if(
    !record?.accountUid ||
    !record.requestId ||
    record.status !== "PENDING" ||
    record.revoked !== false ||
    !Number.isFinite(record.requestExpiresAt) ||
    record.requestExpiresAt <= now
  ) {
    throw new Error("INVALID_CONSENT_REQUEST");
  }

  const token = createInvitationToken();

  const tokenHash =
    await hashInvitationToken(token);

  return {

    token,

    invitation:{

      requestId:record.requestId,

      accountUid:record.accountUid,

      tokenHash,

      status:"PENDING",

      createdAt:now,

      expiresAt:Math.min(
        now + 86400000,
        record.requestExpiresAt
      ),

      consumedAt:null,

      consumed:false,

      revoked:false

    }

  };

}
