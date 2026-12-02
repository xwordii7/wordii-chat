const STAFF_ROLES = new Set([
  "admin",
  "room_manager"
]);

function validUid(uid) {
  return typeof uid === "string" &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(uid) &&
    !["__proto__", "constructor", "prototype"]
      .includes(uid);
}

async function requireOwner(db, user, tournamentId) {
  if (!user?.uid || !user.emailVerified) {
    throw new Error("Unauthorized");
  }

  const tournament = await db.prepare(`
    SELECT owner_uid FROM ff_tournaments
    WHERE id = ?
  `).bind(tournamentId).first();

  if (!tournament ||
      tournament.owner_uid !== user.uid) {
    throw new Error("Owner permission required");
  }

  return tournament.owner_uid;
}

export async function assignStaff(
  db, user, tournamentId, targetUid, role
) {
  const ownerUid = await requireOwner(
    db, user, tournamentId
  );

  if (!validUid(targetUid) ||
      targetUid === ownerUid ||
      !STAFF_ROLES.has(role)) {
    throw new Error("Invalid staff assignment");
  }

  const now = Date.now();

  await db.batch([
    db.prepare(`
      INSERT INTO ff_staff (
        owner_uid,user_uid,role,added_at
      ) VALUES (?,?,?,?)
      ON CONFLICT(owner_uid,user_uid)
      DO UPDATE SET
        role=excluded.role,
        added_at=excluded.added_at
    `).bind(ownerUid,targetUid,role,now),

    db.prepare(`
      INSERT INTO ff_activity_logs (
        id,tournament_id,actor_uid,
        action,created_at
      ) VALUES (?,?,?,?,?)
    `).bind(
      crypto.randomUUID(),
      tournamentId,
      ownerUid,
      "staff_assigned:" + role + ":" + targetUid,
      now
    )
  ]);

  return {
    success:true,
    userUid:targetUid,
    role
  };
}

export async function removeStaff(
  db, user, tournamentId, targetUid
) {
  const ownerUid = await requireOwner(
    db,user,tournamentId
  );

  if (!validUid(targetUid) ||
      targetUid === ownerUid) {
    throw new Error("Invalid member");
  }

  await db.batch([
    db.prepare(`
      DELETE FROM ff_staff
      WHERE owner_uid = ?
      AND user_uid = ?
    `).bind(ownerUid,targetUid),

    db.prepare(`
      INSERT INTO ff_activity_logs (
        id,tournament_id,actor_uid,
        action,created_at
      ) VALUES (?,?,?,?,?)
    `).bind(
      crypto.randomUUID(),
      tournamentId,
      ownerUid,
      "staff_removed:" + targetUid,
      Date.now()
    )
  ]);

  return {success:true};
}

export async function listStaff(
  db,user,tournamentId
) {
  const ownerUid = await requireOwner(
    db,user,tournamentId
  );

  const result = await db.prepare(`
    SELECT user_uid,role,added_at
    FROM ff_staff
    WHERE owner_uid = ?
    ORDER BY added_at DESC
  `).bind(ownerUid).all();

  return result.results || [];
}
