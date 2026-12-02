import {
  hashInvitationToken
} from "./invitation-token.js";

export async function validateInvitation(
  invitation,
  token,
  record
) {

  if(!invitation || !record) {
    return false;
  }

  if(
    invitation.requestId !== record.requestId ||
    invitation.accountUid !== record.accountUid ||
    record.status !== "PENDING" ||
    record.revoked !== false
  ) {
    return false;
  }

  if(
    invitation.status !== "PENDING" ||
    invitation.consumed !== false ||
    invitation.revoked !== false
  ) {
    return false;
  }

  if(
    !Number.isFinite(invitation.expiresAt) ||
    invitation.expiresAt <= Date.now() ||
    !Number.isFinite(record.requestExpiresAt) ||
    record.requestExpiresAt <= Date.now()
  ) {
    return false;
  }

  try {

    const hash =
      await hashInvitationToken(token);

    return hash === invitation.tokenHash;

  } catch {

    return false;

  }

}
