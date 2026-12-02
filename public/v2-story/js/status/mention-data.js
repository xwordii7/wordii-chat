import { MENTION_CONFIG } from "./mention-config.js";

export function collectMentions() {
  const layers = document.querySelectorAll(
    "#overlayLayer [data-mention-uid]"
  );

  const mentions = new Map();

  for (const layer of layers) {
    const data = layer.storyData;
    const uid = layer.dataset.mentionUid;

    if (!data || data.type !== "mention") continue;
    if (!uid || uid.length > 128) continue;
    if (data.targetUid !== uid) continue;

    mentions.set(uid, {
      targetUid: uid,
      username: layer.textContent.trim(),
      type: "mention"
    });
  }

  if (mentions.size > MENTION_CONFIG.maxMentions) {
    throw new Error("Maximum 10 accounts can be mentioned.");
  }

  return [...mentions.values()];
}
