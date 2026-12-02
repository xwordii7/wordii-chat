import {
  getPendingNotifications,
  preparePlayerDeliveries
} from "./notification-queue.js";

export async function runTournamentScheduler(env) {
  if (env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    return {
      ready: false,
      reason: "PROJECT_MISMATCH"
    };
  }

  const db = env.TOURNAMENT_DB;

  if (!db) {
    return {
      ready: false,
      reason: "DATABASE_MISSING"
    };
  }

  const pending = await getPendingNotifications(db);

  let prepared = 0;

  for (const event of pending) {
    prepared += await preparePlayerDeliveries(
      db,
      event.queueId
    );
  }

  return {
    ready: true,
    pending: pending.length,
    prepared,
    deliveryEnabled: false,
    reason: "RECIPIENT_VERIFICATION_REQUIRED"
  };
}
