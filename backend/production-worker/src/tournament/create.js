const MODES = {
  Solo: 1,
  Duo: 2,
  Squad: 4,
  "4v4": 4
};

export async function createTournament(
  db, user, data
) {
  if (!user?.uid || !user.emailVerified) {
    throw new Error("Unauthorized");
  }

  const title = String(data.title || "").trim();
  const mode = String(data.mode || "");
  const maxPlayers = Number(data.maxPlayers);
  const matchTime = Number(data.matchTime);

  if (title.length < 3 || title.length > 80) {
    throw new Error("Invalid tournament title");
  }

  if (!Object.hasOwn(MODES, mode)) {
    throw new Error("Invalid game mode");
  }

  if (
    !Number.isInteger(maxPlayers) ||
    maxPlayers < 2 ||
    maxPlayers > 100 ||
    maxPlayers % MODES[mode] !== 0 ||
    (mode === "4v4" && maxPlayers !== 8)
  ) {
    throw new Error("Invalid player limit");
  }

  if (
    !Number.isSafeInteger(matchTime) ||
    matchTime <= Date.now()
  ) {
    throw new Error("Invalid match time");
  }

  const id = crypto.randomUUID();
  const now = Date.now();

  await db.batch([
    db.prepare(`
      INSERT INTO ff_tournaments (
        id,owner_uid,title,mode,
        match_time,max_players,status,created_at
      ) VALUES (?,?,?,?,?,?,?,?)
    `).bind(
      id,user.uid,title,mode,
      matchTime,maxPlayers,
      "registration_open",now
    ),

    db.prepare(`
      INSERT INTO ff_activity_logs (
        id,tournament_id,actor_uid,
        action,created_at
      ) VALUES (?,?,?,?,?)
    `).bind(
      crypto.randomUUID(),
      id,user.uid,
      "tournament_created",now
    )
  ]);

  return {
    success:true,
    id,
    title,
    mode,
    maxPlayers,
    matchTime,
    status:"registration_open"
  };
}

export async function listOpenTournaments(db) {
  const result = await db.prepare(`
    SELECT id,title,mode,match_time,
           max_players,status
    FROM ff_tournaments
    WHERE status = 'registration_open'
    AND match_time > ?
    ORDER BY match_time ASC
    LIMIT 100
  `).bind(Date.now()).all();

  return result.results || [];
}

export async function listOwnedTournaments(
  db, uid
) {
  const result = await db.prepare(`
    SELECT id,title,mode,match_time,
           max_players,status
    FROM ff_tournaments
    WHERE owner_uid = ?
    ORDER BY created_at DESC
    LIMIT 100
  `).bind(uid).all();

  return result.results || [];
}
