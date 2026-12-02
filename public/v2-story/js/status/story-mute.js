import {
  getStoryAccountScope,
  assertStoryScope
} from "./account-scope.js";

function readMuted(scope) {
  try {
    const data = JSON.parse(
      localStorage.getItem(
        "wordii-story-muted:"+scope
      ) || "[]"
    );

    return Array.isArray(data)
      ? data.filter(id=>typeof id==="string")
      : [];
  } catch {
    return [];
  }
}

export async function getMutedAccounts() {
  const scope = await getStoryAccountScope();

  return readMuted(scope);
}

export async function setStoryMuted(uid,muted=true) {
  if (typeof uid !== "string" ||
      !uid || uid.length>128) {
    throw new Error("Invalid account");
  }

  const scope = await getStoryAccountScope();
  const accounts = new Set(readMuted(scope));

  if (muted) accounts.add(uid);
  else accounts.delete(uid);

  await assertStoryScope(scope);

  localStorage.setItem(
    "wordii-story-muted:"+scope,
    JSON.stringify([...accounts])
  );

  return muted;
}

export async function filterMutedStories(stories) {
  const scope = await getStoryAccountScope();
  const muted = new Set(readMuted(scope));

  await assertStoryScope(scope);

  return stories.filter(
    story=>!muted.has(story.ownerUid)
  );
}
