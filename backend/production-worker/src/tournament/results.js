import {
  canManageTournament
} from "./permissions.js";

export function calculatePoints(kills, placement) {
  const placementPoints = {
    1: 12,
    2: 9,
    3: 8,
    4: 7,
    5: 6,
    6: 5,
    7: 4,
    8: 3,
    9: 2,
    10: 1
  };

  return kills + (placementPoints[placement] || 0);
}

export async function publishResults(
  db, uid, tournamentId, results
) {
  if (!await canManageTournament(
    db, uid, tournamentId, "publish_result"
  )) {
    throw new Error("Permission denied");
  }

  if (!Array.isArray(results) ||
      !results.length ||
      results.length > 100) {
    throw new Error("Invalid results");
  }

  const registered = await db.prepare(`
    SELECT user_uid FROM ff_players
    WHERE tournament_id = ?
  `).bind(tournamentId).all();

  const players = new Set(
    registered.results.map(p => p.user_uid)
  );

  const seen = new Set();
  const statements = [];

  for (const r of results) {
    if (!players.has(r.userUid) ||
        seen.has(r.userUid) ||
        !Number.isInteger(r.kills) ||
        r.kills < 0 || r.kills > 100 ||
        !Number.isInteger(r.placement) ||
        r.placement < 1 ||
        r.placement > players.size) {
      throw new Error("Invalid player result");
    }

    seen.add(r.userUid);

    const points = calculatePoints(
      r.kills, r.placement
    );

    statements.push(db.prepare(`
      INSERT INTO ff_results (
        tournament_id,user_uid,kills,
        placement,points,updated_by,updated_at
      ) VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(tournament_id,user_uid)
      DO UPDATE SET
        kills=excluded.kills,
        placement=excluded.placement,
        points=excluded.points,
        updated_by=excluded.updated_by,
        updated_at=excluded.updated_at
    `).bind(
      tournamentId,
      r.userUid,
      r.kills,
      r.placement,
      points,
      uid,
      Date.now()
    ));
  }

  if (seen.size !== players.size) {
    throw new Error("Submit all player results");
  }

  statements.push(db.prepare(`
    UPDATE ff_tournaments
    SET status = 'completed'
    WHERE id = ?
  `).bind(tournamentId));

  statements.push(db.prepare(`
    INSERT INTO ff_activity_logs
    (id,tournament_id,actor_uid,action,created_at)
    VALUES (?,?,?,?,?)
  `).bind(
    crypto.randomUUID(),
    tournamentId,
    uid,
    "results_published",
    Date.now()
  ));

  await db.batch(statements);

  return {success:true};
}

export async function getLeaderboard(
  db, tournamentId
) {
  const result = await db.prepare(`
    SELECT
      p.player_name AS name,
      p.team_name AS team,
      r.kills,
      r.placement,
      r.points
    FROM ff_results r
    JOIN ff_players p
      ON p.tournament_id = r.tournament_id
      AND p.user_uid = r.user_uid
    WHERE r.tournament_id = ?
    ORDER BY r.points DESC,
             r.kills DESC,
             r.placement ASC,
             r.user_uid ASC
  `).bind(tournamentId).all();

  return result.results || [];
}
