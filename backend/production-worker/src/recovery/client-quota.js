import {
  RECOVERY_CLIENT_POLICY as POLICY
} from "./client-policy.js";

export function createClientQuota(storage) {

  return {

    async reserve(action) {

      if(!["request","verify"].includes(action)) {
        return {allowed:false};
      }

      return storage.transaction(async tx => {

        const now = Date.now();

        const key = "client-quota:" + action;

        const previous = await tx.get(key);

        const history = (
          Array.isArray(previous) ? previous : []
        ).filter(t =>
          Number.isFinite(t) &&
          t <= now &&
          t > now - 86400000
        );

        const hourly = history.filter(
          t => t > now - 3600000
        );

        const hourlyLimit =
          action === "verify"
          ? POLICY.maxVerificationRequestsPerHour
          : POLICY.maxRequestsPerHour;

        const dailyLimit =
          action === "verify"
          ? 90
          : POLICY.maxRequestsPerDay;

        if(
          hourly.length >= hourlyLimit ||
          history.length >= dailyLimit
        ) {
          return {allowed:false};
        }

        history.push(now);

        await tx.put(key,history);

        return {allowed:true};

      });

    }

  };

}
