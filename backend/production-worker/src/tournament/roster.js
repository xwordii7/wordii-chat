import {
  canManageTournament
} from "./permissions.js";

export async function getResultRoster(
  db,user,tournamentId
) {
  if (!user?.uid ||
      !await canManageTournament(
        db,user.uid,tournamentId,"publish_result"
      )) {
    throw new Error("Permission denied");
  }

  const result = await db.prepare(`
    SELECT user_uid,player_name,team_name
    FROM ff_players
    WHERE tournament_id = ?
    ORDER BY registered_at ASC
  `).bind(tournamentId).all();

  return result.results || [];
}
