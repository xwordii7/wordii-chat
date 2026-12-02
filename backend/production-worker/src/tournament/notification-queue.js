import {
  buildRoomNotification
} from "./notifications.js";

export async function queueRoomNotification(
  db,tournamentId,releaseAt
) {
  const id = "room-ready:" + tournamentId;

  await db.prepare(`
    INSERT INTO ff_notification_queue
    (id,tournament_id,event_type,
     release_at,status,created_at)
    VALUES (?,?,?,?,'pending',?)
    ON CONFLICT(id) DO NOTHING
  `).bind(
    id,
    tournamentId,
    "room_ready",
    releaseAt,
    Date.now()
  ).run();

  return id;
}

export async function getPendingNotifications(db) {
  const result = await db.prepare(`
    SELECT q.id,q.tournament_id
    FROM ff_notification_queue q
    JOIN ff_rooms r
      ON r.tournament_id = q.tournament_id
    WHERE q.status = 'pending'
      AND q.release_at <= ?
      AND r.published = 1
      AND r.release_at <= ?
    ORDER BY q.release_at ASC
    LIMIT 50
  `).bind(Date.now(),Date.now()).all();

  const notifications = [];

  for (const row of result.results || []) {
    const payload = await buildRoomNotification(
      db,row.tournament_id
    );

    if (payload) {
      notifications.push({
        queueId:row.id,
        ...payload
      });
    }
  }

  return notifications;
}

export async function claimNotification(db, queueId) {
  const result = await db.prepare(`
    UPDATE ff_notification_queue
    SET status = 'processing',
        attempts = attempts + 1
    WHERE id = ?
      AND status = 'pending'
      AND release_at <= ?
  `).bind(queueId, Date.now()).run();

  return result.meta?.changes === 1;
}


export async function finishNotification(
  db, queueId, delivered
) {
  if (typeof delivered !== "boolean") {
    throw new Error("INVALID_DELIVERY_STATUS");
  }

  const result = await db.prepare(`
    UPDATE ff_notification_queue
    SET status = ?,
        sent_at = ?
    WHERE id = ?
      AND status = 'processing'
  `).bind(
    delivered ? "sent" : "failed",
    delivered ? Date.now() : null,
    queueId
  ).run();

  return result.meta?.changes === 1;
}


export async function preparePlayerDeliveries(db, queueId) {
  const now = Date.now();

  const result = await db.prepare(`
    INSERT INTO ff_notification_deliveries
      (queue_id,user_uid,status,created_at,updated_at)
    SELECT q.id,p.user_uid,'pending',?,?
    FROM ff_notification_queue q
    JOIN ff_players p
      ON p.tournament_id = q.tournament_id
    JOIN ff_rooms r
      ON r.tournament_id = q.tournament_id
    WHERE q.id = ?
      AND q.status IN ('pending','processing')
      AND q.release_at <= ?
      AND r.published = 1
      AND r.release_at <= ?
    ON CONFLICT(queue_id,user_uid) DO NOTHING
  `).bind(now,now,queueId,now,now).run();

  return result.meta?.changes || 0;
}


export async function retryPlayerDelivery(
  db, queueId, userUid
) {
  const now = Date.now();

  const result = await db.prepare(`
    UPDATE ff_notification_deliveries
    SET status = 'pending',
        updated_at = ?
    WHERE queue_id = ?
      AND user_uid = ?
      AND status = 'failed'
      AND attempts < 3
      AND updated_at <= ?
  `).bind(
    now,
    queueId,
    userUid,
    now - 60000
  ).run();

  return result.meta?.changes === 1;
}


export async function claimPlayerDelivery(
  db, queueId, userUid
) {
  const result = await db.prepare(`
    UPDATE ff_notification_deliveries
    SET status = 'processing',
        attempts = attempts + 1,
        updated_at = ?
    WHERE queue_id = ?
      AND user_uid = ?
      AND status = 'pending'
      AND attempts < 3
  `).bind(
    Date.now(), queueId, userUid
  ).run();

  return result.meta?.changes === 1;
}

export async function finishPlayerDelivery(
  db, queueId, userUid, delivered
) {
  if (typeof delivered !== "boolean") {
    throw new Error("INVALID_DELIVERY_STATUS");
  }

  const now = Date.now();

  const result = await db.prepare(`
    UPDATE ff_notification_deliveries
    SET status = ?,
        updated_at = ?,
        sent_at = ?
    WHERE queue_id = ?
      AND user_uid = ?
      AND status = 'processing'
  `).bind(
    delivered ? "sent" : "failed",
    now,
    delivered ? now : null,
    queueId,
    userUid
  ).run();

  return result.meta?.changes === 1;
}
