export function shouldDeleteInvitation(
  invitation,
  now = Date.now()
) {

  if(!invitation) {
    return false;
  }

  if(
    !Number.isFinite(invitation.expiresAt)
  ) {
    return false;
  }

  return invitation.expiresAt <= now;

}

export function sanitizeConsumedInvitation(
  invitation
) {

  if(
    !invitation ||
    invitation.consumed !== true
  ) {
    throw new Error("INVALID_INVITATION");
  }

  return {

    requestId:invitation.requestId,

    status:"CONSUMED",

    consumed:true,

    consumedAt:invitation.consumedAt,

    expiresAt:invitation.expiresAt

  };

}
