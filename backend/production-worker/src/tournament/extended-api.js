import { getResultRoster } from "./roster.js";
import { listManagedTournaments } from "./managed.js";
import {
  createTournament,
  listOpenTournaments,
  listOwnedTournaments
} from "./create.js";

import {
  assignStaff,
  removeStaff,
  listStaff
} from "./staff.js";

import {
  registerPlayer,
  getMyRegistrations,
  getSlotStatus
} from "./registration.js";

import {
  publishResults,
  getLeaderboard
} from "./results.js";

function reply(data,status=200) {
  return new Response(JSON.stringify(data),{
    status,
    headers:{
      "Content-Type":"application/json",
      "Cache-Control":"no-store"
    }
  });
}

export async function handleExtendedAPI(
  request,db,user
) {
  if (!user?.uid || !user.emailVerified) {
    return reply({
      ok:false,error:"Unauthorized"
    },401);
  }

  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const id = url.searchParams.get("id");

  try {
    let result;

    if (method === "GET") {
      switch(path) {

        case "/api/tournament/managed":
          result = await listManagedTournaments(db,user.uid);
          break;

        case "/api/tournament/list":
          result = await listOpenTournaments(db);
          break;

        case "/api/tournament/owned":
          result = await listOwnedTournaments(
            db,user.uid
          );
          break;

        case "/api/tournament/my-registrations":
          result = await getMyRegistrations(db,user);
          break;

        case "/api/tournament/slots":
          result = await getSlotStatus(db,id);
          break;

        case "/api/tournament/staff/list":
          result = await listStaff(db,user,id);
          break;

        case "/api/tournament/roster":
          result = await getResultRoster(db,user,id);
          break;

        case "/api/tournament/leaderboard":
          result = await getLeaderboard(db,id);
          break;

        default:
          return null;
      }

    } else if (method === "POST") {

      const supported = new Set([
        "/api/tournament/create",
        "/api/tournament/register",
        "/api/tournament/staff/assign",
        "/api/tournament/staff/remove",
        "/api/tournament/results/publish"
      ]);

      if (!supported.has(path)) return null;

      const raw = await request.text();

      if (raw.length > 65536) {
        return reply({
          ok:false,error:"Request too large"
        },413);
      }

      const data = JSON.parse(raw);

      if (!data || typeof data !== "object" ||
          Array.isArray(data)) {
        return reply({
          ok:false,error:"Invalid request"
        },400);
      }

      switch(path) {

        case "/api/tournament/create":
          if (user.claims?.admin !== true) {
            return reply({
              ok:false,
              error:"Only authorized owners can create tournaments"
            },403);
          }
          result = await createTournament(
            db,user,data
          );
          break;

        case "/api/tournament/register":
          result = await registerPlayer(
            db,user,data.tournamentId,data
          );
          break;

        case "/api/tournament/staff/assign":
          result = await assignStaff(
            db,user,data.tournamentId,
            data.userUid,data.role
          );
          break;

        case "/api/tournament/staff/remove":
          result = await removeStaff(
            db,user,data.tournamentId,data.userUid
          );
          break;

        case "/api/tournament/results/publish":
          result = await publishResults(
            db,user.uid,data.tournamentId,
            data.results
          );
          break;
      }

    } else {
      return null;
    }

    return reply({ok:true,data:result});

  } catch {
    return reply({
      ok:false,
      error:"Tournament request rejected"
    },400);
  }
}
