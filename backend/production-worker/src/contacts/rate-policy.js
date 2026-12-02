export const CONTACT_RATE_POLICY = Object.freeze({
  maxRequestsPerHour:5,
  maxRequestsPerDay:20,
  maxPendingRequests:20,
  pairCooldownMs:7*24*60*60*1000
});

export function calculateContactQuota(record,now=Date.now()) {

  if(!Number.isSafeInteger(now) || now <= 0) {
    throw new Error("INVALID_TIME");
  }

  const history = record === null
    ? []
    : record?.history;

  if(
    !Array.isArray(history) ||
    history.length > 20 ||
    history.some(value=>
      !Number.isSafeInteger(value) ||
      value <= 0 ||
      value > now
    )
  ) {
    throw new Error("INVALID_QUOTA");
  }

  const daily = history.filter(
    value=>value > now-86400000
  );

  const hourly = daily.filter(
    value=>value > now-3600000
  );

  if(
    hourly.length >= CONTACT_RATE_POLICY.maxRequestsPerHour ||
    daily.length >= CONTACT_RATE_POLICY.maxRequestsPerDay
  ) {
    throw new Error("CONTACT_RATE_LIMIT");
  }

  return {
    history:[...daily,now],
    updatedAt:now
  };
}
