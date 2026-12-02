export async function listManagedTournaments(
 db,uid
) {
 const result = await db.prepare(`
   SELECT DISTINCT
     t.id,t.title,t.mode,t.match_time,
     t.max_players,t.status,s.role
   FROM ff_tournaments t
   JOIN ff_staff s
     ON s.owner_uid = t.owner_uid
   WHERE s.user_uid = ?
     AND s.role IN ('admin','room_manager')
     AND t.status != 'completed'
   ORDER BY t.match_time ASC
   LIMIT 100
 `).bind(uid).all();

 return result.results || [];
}
