import { RECOVERY_LIMITS } from "./limits.js";

export function createRecoveryQuota(storage) {

  return {

    async reserve() {

      return storage.transaction(async tx => {

        const now = Date.now();

        const previous =
          await tx.get("recovery-quota") || [];

        const history = previous.filter(
          time => time > now - 86400000
        );

        const hourly = history.filter(
          time => time > now - 3600000
        );

        const last = history.at(-1) || 0;

        if (
          now-last <
          RECOVERY_LIMITS.resendCooldownSeconds*1000
        ) {
          return {
            allowed:false,
            reason:"RESEND_COOLDOWN"
          };
        }

        if (
          hourly.length >=
          RECOVERY_LIMITS.maxRequestsPerAccountPerHour ||
          history.length >=
          RECOVERY_LIMITS.maxRequestsPerAccountPerDay
        ) {
          return {
            allowed:false,
            reason:"RATE_LIMITED"
          };
        }

        history.push(now);

        await tx.put("recovery-quota",history);

        return {allowed:true};

      });

    }

  };

}
