const validId = value =>
  typeof value === "string" &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value);

export function validateCallSignal({
  verifiedUid,
  session,
  signal,
  permissionVerified=false
}) {

  if (
    permissionVerified !== true ||
    !verifiedUid ||
    !session ||
    !signal ||
    !validId(session.id) ||
    signal.callId !== session.id ||
    session.callerUid === session.recipientUid ||
    !Array.isArray(session.participants) ||
    session.participants.length !== 2 ||
    !session.participants.includes(session.callerUid) ||
    !session.participants.includes(session.recipientUid) ||
    !session.participants.includes(verifiedUid) ||
    !["connecting","connected","reconnecting"]
      .includes(session.state)
  ) {
    throw new Error("SIGNAL_DENIED");
  }

  const type = signal.type;
  const data = signal.data;

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new Error("INVALID_SIGNAL");
  }

  if (type === "offer" || type === "answer") {

    if (
      data.type !== type ||
      typeof data.sdp !== "string" ||
      data.sdp.length > 60000 ||
      !data.sdp.startsWith("v=0")
    ) {
      throw new Error("INVALID_DESCRIPTION");
    }

    for (const line of data.sdp.split(/\r?\n/)) {
      if (
        line.startsWith("a=candidate:") &&
        !/\btyp relay\b/.test(line)
      ) {
        throw new Error("RELAY_REQUIRED");
      }
    }

    if (
      type === "offer" &&
      verifiedUid !== session.callerUid
    ) {
      throw new Error("SIGNAL_DENIED");
    }

    if (
      type === "answer" &&
      verifiedUid !== session.recipientUid
    ) {
      throw new Error("SIGNAL_DENIED");
    }

    return {
      callId:session.id,
      senderUid:verifiedUid,
      type,
      data:{
        type,
        sdp:data.sdp
      },
      createdAt:Date.now()
    };
  }

  if (type === "candidate") {

    if (
      typeof data.candidate !== "string" ||
      data.candidate.length > 2048 ||
      !/\btyp relay\b/.test(data.candidate)
    ) {
      throw new Error("RELAY_REQUIRED");
    }

    return {
      callId:session.id,
      senderUid:verifiedUid,
      type,
      data:{
        candidate:data.candidate,
        sdpMid:
          typeof data.sdpMid === "string"
          ? data.sdpMid.slice(0,64)
          : null,
        sdpMLineIndex:
          Number.isInteger(data.sdpMLineIndex)
          ? data.sdpMLineIndex
          : null
      },
      createdAt:Date.now()
    };
  }

  throw new Error("INVALID_SIGNAL_TYPE");
}
