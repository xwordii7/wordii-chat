import {
  canViewStory
} from "./permissions.js";

async function interactionId(storyId,uid) {
  const input = new TextEncoder().encode(
    JSON.stringify([storyId,uid])
  );

  const hash = await crypto.subtle.digest(
    "SHA-256",input
  );

  return [...new Uint8Array(hash)]
    .map(n=>n.toString(16).padStart(2,"0"))
    .join("");
}

async function authorize({
  verifiedUid,
  storyId,
  repository
}) {
  if (!verifiedUid) {
    throw new Error("Authentication required");
  }

  if (typeof storyId!=="string" ||
      !/^[a-zA-Z0-9_-]{1,150}$/.test(storyId)) {
    throw new Error("Invalid story");
  }

  const story = await repository.readStory(storyId);

  if (!story || story.id !== storyId) {
    throw new Error("Story unavailable");
  }

  const context =
    await repository.readStoryAccessContext(
      story,verifiedUid
    );

  if (context?.viewer?.uid !== verifiedUid) {
    throw new Error("ACCESS_DENIED");
  }

  if (!canViewStory({
    ...context,
    story,
    now:Date.now()
  })) {
    throw new Error("Story unavailable");
  }

  return story;
}

export async function recordStoryView({
  verifiedUid,
  storyId,
  repository
}) {
  const story = await authorize({
    verifiedUid,storyId,repository
  });

  if (story.ownerUid===verifiedUid) {
    return {recorded:false};
  }

  const id = await interactionId(
    storyId,verifiedUid
  );

  await repository.createViewIfAbsent({
    id,
    storyId,
    viewerUid:verifiedUid,
    ownerUid:story.ownerUid,
    createdAt:Date.now()
  });

  return {recorded:true};
}

export async function setStoryLike({
  verifiedUid,
  storyId,
  liked,
  repository
}) {
  if (typeof liked!=="boolean") {
    throw new Error("Invalid like state");
  }

  const story = await authorize({
    verifiedUid,storyId,repository
  });

  if (story.ownerUid===verifiedUid) {
    throw new Error("Cannot like your own story");
  }

  const id = await interactionId(
    storyId,verifiedUid
  );

  await repository.setLikeState({
    id,
    storyId,
    userUid:verifiedUid,
    ownerUid:story.ownerUid,
    liked,
    updatedAt:Date.now()
  });

  return {liked};
}
