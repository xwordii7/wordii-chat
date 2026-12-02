const ROLE_ACTIONS = Object.freeze({
  admin: [
    "edit_tournament",
    "manage_players",
    "set_room",
    "publish_room",
    "publish_result"
  ],
  room_manager: [
    "set_room",
    "publish_room"
  ]
});

export async function getTournamentRole(db, uid, tournamentId) {
  if (!uid || !tournamentId) return null;

  const tournament = await db.prepare(
    "SELECT owner_uid FROM ff_tournaments WHERE id = ?"
  ).bind(tournamentId).first();

  if (!tournament) return null;

  if (tournament.owner_uid === uid) {
    return "owner";
  }

  const staff = await db.prepare(
    "SELECT role FROM ff_staff WHERE owner_uid = ? AND user_uid = ?"
  ).bind(tournament.owner_uid, uid).first();

  return staff?.role || "player";
}

export async function canManageTournament(
  db, uid, tournamentId, action
) {
  const role = await getTournamentRole(
    db, uid, tournamentId
  );

  if (role === "owner") return true;

  return (ROLE_ACTIONS[role] || []).includes(action);
}
