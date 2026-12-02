export async function registerPlayer(
  db, user, tournamentId, data
) {
  if (!user?.uid || !user.emailVerified) {
    throw new Error("Unauthorized");
  }

  const ffUid = String(data.ffUid || "").trim();
  const name = String(data.name || "").trim();
  const team = String(data.team || "").trim();

  if (!/^[0-9]{5,20}$/.test(ffUid)) {
    throw new Error("Invalid Free Fire UID");
  }

  if (name.length < 2 || name.length > 40) {
    throw new Error("Invalid player name");
  }

  if (team.length > 40) {
    throw new Error("Invalid team name");
  }

  const result = await db.prepare(`
    INSERT INTO ff_players (
      tournament_id,user_uid,ff_uid,
      player_name,team_name,registered_at
    )
    SELECT id,?,?,?,?,?
    FROM ff_tournaments
    WHERE id = ?
      AND status = 'registration_open'
      AND match_time > ?
      AND (
        SELECT COUNT(*)
        FROM ff_players
        WHERE tournament_id = ?
      ) < max_players
      AND NOT EXISTS (
        SELECT 1 FROM ff_players
        WHERE tournament_id = ?
        AND (user_uid = ? OR ff_uid = ?)
      )
  `).bind(
    user.uid,ffUid,name,team,Date.now(),
    tournamentId,Date.now(),
    tournamentId,tournamentId,
    user.uid,ffUid
  ).run();

  if (result.meta.changes !== 1) {
    throw new Error(
      "Registration closed, full or already registered"
    );
  }

  return {
    success:true,
    tournamentId,
    registered:true
  };
}

export async function getMyRegistrations(db,user) {
  if (!user?.uid || !user.emailVerified) {
    throw new Error("Unauthorized");
  }

  const result = await db.prepare(`
    SELECT
      t.id,t.title,t.mode,t.match_time,
      t.status,p.player_name,p.team_name,
      p.registered_at
    FROM ff_players p
    JOIN ff_tournaments t
      ON t.id = p.tournament_id
    WHERE p.user_uid = ?
    ORDER BY t.match_time DESC
    LIMIT 100
  `).bind(user.uid).all();

  return result.results || [];
}

export async function getSlotStatus(
  db,tournamentId
) {
  const result = await db.prepare(`
    SELECT
      t.max_players,
      t.status,
      COUNT(p.user_uid) AS registered
    FROM ff_tournaments t
    LEFT JOIN ff_players p
      ON p.tournament_id = t.id
    WHERE t.id = ?
    GROUP BY t.id
  `).bind(tournamentId).first();

  if (!result) {
    throw new Error("Tournament not found");
  }

  return {
    total:result.max_players,
    registered:result.registered,
    available:Math.max(
      0,result.max_players-result.registered
    ),
    status:result.status
  };
}
