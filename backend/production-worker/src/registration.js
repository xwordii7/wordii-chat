export function normalizeUsername(raw) {
  if (typeof raw !== "string") {
    throw new Error("Invalid username");
  }

  const username = raw.trim()
    .toLowerCase()
    .replace(/^@/, "");

  if (!/^[a-z0-9_.]{3,24}$/.test(username)) {
    throw new Error("Invalid username format");
  }

  if (
    username.startsWith(".") ||
    username.endsWith(".") ||
    username.includes("..")
  ) {
    throw new Error("Invalid username format");
  }

  if (/^__.*__$/.test(username)) {
    throw new Error("Reserved username");
  }

  return username;
}

export async function lookupUsername(
  env, username, accessToken
) {
  if (env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
    throw new Error("Invalid Firebase project");
  }

  const project = encodeURIComponent(
    env.FIREBASE_PROJECT_ID
  );

  const key = encodeURIComponent(
    normalizeUsername(username)
  );

  const url =
    `https://firestore.googleapis.com/v1/projects/${project}` +
    `/databases/(default)/documents/usernames/${key}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    },
    signal: AbortSignal.timeout(15000),
    redirect: "error"
  });

  if (response.status === 404) {
    return { available: true };
  }

  if (response.ok) {
    return { available: false };
  }

  throw new Error("Username check unavailable");
}
