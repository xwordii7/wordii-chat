export function needsMediaCleanup(
  record,
  now=Date.now()
) {

  if(!record) return false;

  if(record.status === "PUBLISHED") {

    return false;

  }

  if(
    record.leaseId &&
    record.leaseExpiresAt > now
  ) {

    return false;

  }

  if(record.cleanupRequired === true) {

    return true;

  }

  if(
    ["REJECTED","CANCELLED","EXPIRED","DELETED"]
      .includes(record.status)
  ) {

    return true;

  }

  return Number.isFinite(record.expiresAt) &&
    record.expiresAt <= now;

}
