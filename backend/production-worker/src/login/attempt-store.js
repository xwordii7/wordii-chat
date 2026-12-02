export function createAttemptStore({
  runTransaction
}) {

  return {
    async consumeAtomically({
      limits,
      windowSeconds
    }) {

      if (!Array.isArray(limits) ||
          !limits.length ||
          windowSeconds <= 0) {
        return false;
      }

      const now = Date.now();

      return runTransaction(async transaction => {

        const records = [];

        for (const limit of limits) {

          const record =
            await transaction.read(limit.key);

          const active =
            record &&
            record.expiresAt > now;

          const count =
            active ? record.count : 0;

          if (count >= limit.max) {
            return false;
          }

          records.push({
            key:limit.key,
            count:count + 1,
            expiresAt:active
              ? record.expiresAt
              : now + windowSeconds * 1000
          });
        }

        for (const record of records) {
          await transaction.write(
            record.key,
            {
              count:record.count,
              expiresAt:record.expiresAt
            }
          );
        }

        return true;
      });
    }
  };
}
