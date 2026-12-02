import {
  MESSAGE_SECURITY
} from "./security.js";

export function calculateMessageRateLimit(
  history,
  now = Date.now()
) {

  if(
    !Array.isArray(history) ||
    history.length > 300 ||
    !Number.isSafeInteger(now)
  ) {
    throw new Error("INVALID_RATE_HISTORY");
  }

  if(history.some(value=>

    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > now

  )) {
    throw new Error("INVALID_RATE_HISTORY");
  }

  const hourly = history.filter(
    time=>time > now-3600000
  );

  const minute = hourly.filter(
    time=>time > now-60000
  );

  const allowed =

    minute.length <
      MESSAGE_SECURITY.maxMessagesPerMinute &&

    hourly.length <
      MESSAGE_SECURITY.maxMessagesPerHour;

  return {

    allowed,

    history:allowed
      ? [...hourly,now]
      : hourly,

    remainingMinute:Math.max(

      0,

      MESSAGE_SECURITY.maxMessagesPerMinute -
      minute.length -
      (allowed ? 1 : 0)

    )

  };

}
