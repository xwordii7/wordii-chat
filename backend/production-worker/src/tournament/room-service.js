import {
  encryptRoomValue,
  decryptRoomValue
} from "./crypto.js";

import {
  canManageTournament
} from "./permissions.js";

export async function saveRoom(
  db, uid, tournamentId, roomId, password, secret
) {
  if (!await canManageTournament(
    db, uid, tournamentId, "set_room"
  )) {
    throw new Error("Permission denied");
  }

  roomId = String(roomId || "").trim();
  password = String(password || "").trim();

  if (!/^[0-9]{1,30}$/.test(roomId) ||
      !password || password.length > 50) {
    throw new Error("Invalid room details");
  }

  const encryptedId = await encryptRoomValue(
    roomId, secret, tournamentId + ":roomId"
  );

  const encryptedPassword = await encryptRoomValue(
    password, secret, tournamentId + ":password"
  );

  await db.batch([
    db.prepare(`
      INSERT INTO ff_rooms (
        tournament_id, room_id, room_password,
        published, release_at, updated_by, updated_at
      ) VALUES (?, ?, ?, 0, NULL, ?, ?)
      ON CONFLICT(tournament_id) DO UPDATE SET
        room_id = excluded.room_id,
        room_password = excluded.room_password,
        published = 0,
        release_at = NULL,
        updated_by = excluded.updated_by,
        updated_at = excluded.updated_at
    `).bind(
      tournamentId, encryptedId, encryptedPassword, uid, Date.now()
    ),

    db.prepare(`
      INSERT INTO ff_activity_logs
      (id,tournament_id,actor_uid,action,created_at)
      VALUES (?,?,?,?,?)
    `).bind(
      crypto.randomUUID(), tournamentId,
      uid, "room_saved", Date.now()
    )
  ]);

  return { success: true };
}

export async function publishRoom(
  db, uid, tournamentId, releaseAt = Date.now()
) {
  if (!await canManageTournament(
    db, uid, tournamentId, "publish_room"
  )) {
    throw new Error("Permission denied");
  }

  if (!Number.isSafeInteger(releaseAt) ||
      releaseAt < Date.now() - 60000) {
    throw new Error("Invalid release time");
  }

  const room = await db.prepare(
    "SELECT tournament_id FROM ff_rooms WHERE tournament_id = ?"
  ).bind(tournamentId).first();

  if (!room) throw new Error("Save room details first");

  await db.batch([
    db.prepare(`
      UPDATE ff_rooms SET
      published = 1, release_at = ?,
      updated_by = ?, updated_at = ?
      WHERE tournament_id = ?
    `).bind(releaseAt, uid, Date.now(), tournamentId),

    db.prepare(`
      UPDATE ff_tournaments
      SET status = 'registration_closed'
      WHERE id = ?
    `).bind(tournamentId),

    db.prepare(`
      INSERT INTO ff_activity_logs
      (id,tournament_id,actor_uid,action,created_at)
      VALUES (?,?,?,?,?)
    `).bind(
      crypto.randomUUID(), tournamentId,
      uid, "room_published", Date.now()
    ),

    db.prepare(`
      INSERT INTO ff_notification_queue
      (id,tournament_id,event_type,
       release_at,status,created_at)
      VALUES (?,?,?,?,'pending',?)
      ON CONFLICT(id) DO UPDATE SET
        release_at = excluded.release_at
      WHERE ff_notification_queue.status = 'pending'
    `).bind(
      "room-ready:" + tournamentId,
      tournamentId,
      "room_ready",
      releaseAt,
      Date.now()
    )
  ]);

  return { success: true, releaseAt };
}

export async function getPlayerRoom(
  db, uid, tournamentId, secret
) {
  if (!uid) throw new Error("Login required");

  const room = await db.prepare(`
    SELECT r.room_id AS roomId,
           r.room_password AS password
    FROM ff_rooms r
    JOIN ff_players p
      ON p.tournament_id = r.tournament_id
    WHERE r.tournament_id = ?
      AND p.user_uid = ?
      AND r.published = 1
      AND r.release_at <= ?
  `).bind(tournamentId, uid, Date.now()).first();

  if (!room) return null;

  return {
    roomId: await decryptRoomValue(
      room.roomId, secret,
      tournamentId + ":roomId"
    ),
    password: await decryptRoomValue(
      room.password, secret,
      tournamentId + ":password"
    )
  };
}
