import {
  saveRoom,
  publishRoom,
  getPlayerRoom
} from "./room-service.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

export async function handleTournamentAPI(
  request, db, authenticatedUser, secret
) {
  const uid = authenticatedUser?.uid;

  if (!uid || typeof uid !== "string" ||
      !authenticatedUser.emailVerified) {
    return json({
      error: "Login required"
    }, 401);
  }

  const url = new URL(request.url);
  const path = url.pathname;

  try {

    if (
      path === "/api/tournament/room/save" &&
      request.method === "POST"
    ) {
      const body = await request.json();

      const result = await saveRoom(
        db,
        uid,
        body.tournamentId,
        body.roomId,
        body.roomPassword ?? body.password,
        secret
      );

      return json(result);
    }

    if (
      path === "/api/tournament/room/publish" &&
      request.method === "POST"
    ) {
      const body = await request.json();

      const result = await publishRoom(
        db,
        uid,
        body.tournamentId,
        body.releaseAt ?? Date.now()
      );

      return json(result);
    }

    if (
      path === "/api/tournament/room/view" &&
      request.method === "GET"
    ) {
      const tournamentId =
        url.searchParams.get("id");

      if (!tournamentId) {
        return json({
          error: "Tournament ID required"
        }, 400);
      }

      const room = await getPlayerRoom(
        db, uid, tournamentId, secret
      );

      if (!room) {
        return json({
          available: false
        });
      }

      return json({
        available: true,
        roomId: room.roomId,
        password: room.password
      });
    }

    return json({
      error: "Endpoint not found"
    }, 404);

  } catch (error) {

    if (error.message === "Permission denied") {
      return json({
        error: "Permission denied"
      }, 403);
    }

    const allowedErrors = [
      "Invalid room details",
      "Invalid release time",
      "Save room details first"
    ];

    if (allowedErrors.includes(error.message)) {
      return json({
        error: error.message
      }, 400);
    }

    return json({
      error: "Tournament request failed"
    }, 500);
  }
}
