import { getAccessToken } from "./firebase.js";
import {
  normalizeUsername,
  lookupUsername
} from "./registration.js";

export async function checkUsername(env, raw) {
  const username = normalizeUsername(raw);

  const token = await getAccessToken(
    env,
    "https://www.googleapis.com/auth/datastore"
  );

  const result = await lookupUsername(
    env,
    username,
    token
  );

  return {
    ok: true,
    username,
    available: result.available
  };
}
