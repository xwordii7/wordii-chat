import { STORY_CONFIG } from "./story-config.js";

export function createPreviewStory({
  audience="private",
  mediaType="image"
} = {}) {

  if (!STORY_CONFIG.audiences.includes(audience)) {
    throw new Error("Invalid story audience");
  }

  if (!["image","video"].includes(mediaType)) {
    throw new Error("Invalid story media");
  }

  const now = Date.now();

  return {
    id:crypto.randomUUID(),
    createdAt:now,
    expiresAt:now+STORY_CONFIG.lifetimeMs,
    audience,
    mediaType,
    state:"preview",
    views:0,
    likes:0
  };
}

export function isStoryActive(story,now=Date.now()) {
  if (!story ||
      !Number.isSafeInteger(story.createdAt) ||
      story.createdAt <= 0 ||
      !Number.isSafeInteger(story.expiresAt)) {
    return false;
  }

  return story.state !== "deleted" &&
    story.createdAt <= now &&
    story.expiresAt > now &&
    story.expiresAt-story.createdAt ===
      STORY_CONFIG.lifetimeMs;
}

export function remainingStoryTime(
  story,now=Date.now()
) {
  if (!isStoryActive(story,now)) return 0;

  return Math.max(0,story.expiresAt-now);
}

export function activeStories(
  stories,now=Date.now()
) {
  return stories
    .filter(story=>isStoryActive(story,now))
    .sort((a,b)=>b.createdAt-a.createdAt);
}
