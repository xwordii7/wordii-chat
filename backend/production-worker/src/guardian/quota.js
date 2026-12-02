import {
  GUARDIAN_RATE_POLICY
} from "./rate-policy.js";

export function calculateInvitationQuota(
  history,
  now = Date.now()
) {

  if(!Array.isArray(history)) {
    throw new Error("INVALID_QUOTA_HISTORY");
  }

  if(history.some(value=>
    !Number.isSafeInteger(value) ||
    value > now
  )) {
    throw new Error("INVALID_QUOTA_HISTORY");
  }

  const daily = history.filter(
    time=>time > now-86400000
  );

  const hourly = daily.filter(
    time=>time > now-3600000
  );

  const last = Math.max(0,...daily);

  const allowed =

    daily.length <
      GUARDIAN_RATE_POLICY.maxRequestsPerDay &&

    hourly.length <
      GUARDIAN_RATE_POLICY.maxRequestsPerHour &&

    now-last >=
      GUARDIAN_RATE_POLICY.minimumResendSeconds*1000;

  return {

    allowed,

    history:allowed
      ? [...daily,now]
      : daily

  };

}
