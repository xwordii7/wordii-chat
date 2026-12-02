export async function getRoomRecipients(
  db, tournamentId
) {
  const result = await db.prepare(`
    SELECT DISTINCT p.user_uid
    FROM ff_players p
    JOIN ff_rooms r
      ON r.tournament_id = p.tournament_id
    WHERE p.tournament_id = ?
      AND r.published = 1
      AND r.release_at <= ?
  `).bind(tournamentId, Date.now()).all();

  return (result.results || []).map(
    row => row.user_uid
  );
}

export async function buildRoomNotification(
  db, tournamentId
) {
  const tournament = await db.prepare(`
    SELECT id, title, mode
    FROM ff_tournaments
    WHERE id = ?
  `).bind(tournamentId).first();

  if (!tournament) return null;

  const recipients = await getRoomRecipients(
    db, tournamentId
  );

  if (!recipients.length) return null;

  return {
    type: "tournament_room_ready",
    tournamentId,
    recipients,
    title: "Room Details Available",
    body: tournament.title +
      " - Open Tournament Bot to view room details.",
    createdAt: Date.now()
  };
}
