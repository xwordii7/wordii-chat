export function buildContactRequestResponse(
  records,
  authenticatedUid,
  now = Date.now()
) {

  if (
    !Array.isArray(records) ||
    typeof authenticatedUid !== "string" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(authenticatedUid)
  ) {
    throw new Error("INVALID_REQUEST_LIST");
  }

  const incoming = [];
  const outgoing = [];
  const seen = new Set();

  for (const record of records) {

    if (
      !record ||
      record.status !== "PENDING" ||
      !Number.isFinite(record.expiresAt) ||
      record.expiresAt <= now ||
      !Number.isFinite(record.createdAt) ||
      record.createdAt > now ||
      typeof record.id !== "string" ||
      !/^[a-f0-9]{64}$/.test(record.id) ||
      typeof record.generation !== "string" ||
      record.senderUid === record.recipientUid ||
      seen.has(record.id)
    ) continue;

    const received =
      record.recipientUid === authenticatedUid;

    const sent =
      record.senderUid === authenticatedUid;

    if (!received && !sent) continue;

    const targetUid = received
      ? record.senderUid
      : record.recipientUid;

    if (
      typeof targetUid !== "string" ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(targetUid)
    ) continue;

    seen.add(record.id);

    const item = {
      requestId:record.id,
      generation:record.generation,
      targetUid,
      status:"PENDING",
      createdAt:record.createdAt,
      expiresAt:record.expiresAt,
      actions:received
        ? ["accept","reject"]
        : ["cancel"]
    };

    if (received) incoming.push(item);
    else outgoing.push(item);
  }

  const newest = (a,b)=>b.createdAt-a.createdAt;

  return {
    success:true,
    incoming:incoming.sort(newest).slice(0,20),
    outgoing:outgoing.sort(newest).slice(0,20)
  };
}
