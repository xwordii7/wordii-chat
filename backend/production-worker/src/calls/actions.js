export function validateCallAction({
  verifiedUid,
  session,
  action,
  permissionVerified=false
}) {
  if (!verifiedUid ||
      !session ||
      permissionVerified!==true) {
    throw new Error("Unauthorized");
  }

  if (
    session.callerUid === session.recipientUid ||
    !Array.isArray(session.participants) ||
    session.participants.length !== 2 ||
    !session.participants.includes(session.callerUid) ||
    !session.participants.includes(session.recipientUid)
  ) {
    throw new Error("Invalid call session");
  }

  const caller =
    session.callerUid===verifiedUid;

  const recipient =
    session.recipientUid===verifiedUid;

  if (!caller && !recipient) {
    throw new Error("Unauthorized");
  }

  const now = Date.now();

  if (action==="accept" ||
      action==="decline") {

    if (!recipient ||
        session.state!=="ringing" ||
        !Number.isSafeInteger(
          session.ringingExpiresAt
        ) ||
        session.ringingExpiresAt<=now) {
      throw new Error("Call unavailable");
    }

    return action==="accept"
      ? {
          state:"connecting",
          acceptedAt:now
        }
      : {
          state:"declined",
          endedAt:now
        };
  }

  if (action==="end") {
    if (![
      "ringing",
      "connecting",
      "connected",
      "reconnecting"
    ].includes(session.state)) {
      throw new Error("Call already finished");
    }

    return {
      state:"ended",
      endedAt:now
    };
  }

  throw new Error("Invalid call action");
}
