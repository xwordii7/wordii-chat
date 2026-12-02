export const SEARCH_LIMITS = Object.freeze({
  perMinute:5,
  perHour:30,
  perDay:100,
  minimumInterval:2000
});

export function calculateSearchQuota(
  record,
  now = Date.now()
) {

  if(!Number.isSafeInteger(now) || now <= 0) {
    throw new Error("INVALID_TIME");
  }

  const history = record === null
    ? []
    : record?.history;

  if(
    !Array.isArray(history) ||
    history.length > SEARCH_LIMITS.perDay ||
    history.some(t=>
      !Number.isSafeInteger(t) ||
      t <= 0 ||
      t > now
    )
  ) {
    throw new Error("INVALID_SEARCH_QUOTA");
  }

  const daily = history.filter(
    t=>t > now-86400000
  );

  const hourly = daily.filter(
    t=>t > now-3600000
  );

  const minute = hourly.filter(
    t=>t > now-60000
  );

  if(
    daily.length >= SEARCH_LIMITS.perDay ||
    hourly.length >= SEARCH_LIMITS.perHour ||
    minute.length >= SEARCH_LIMITS.perMinute
  ) {
    throw new Error("SEARCH_RATE_LIMIT");
  }

  if(
    daily.length &&
    now-Math.max(...daily) <
      SEARCH_LIMITS.minimumInterval
  ) {
    throw new Error("SEARCH_COOLDOWN");
  }

  return {
    history:[...daily,now],
    updatedAt:now,
    schemaVersion:2
  };
}
