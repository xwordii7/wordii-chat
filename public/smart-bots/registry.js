export const BOT_REGISTRY = Object.freeze([
  Object.freeze({
    id: "xwordii-iq",
    name: "Xwordii IQ",
    username: "xwordii_iq_bot",
    description: "Official Wordii smart assistant",
    icon: "🤖",
    commands: ["/start","/help","/about"]
  }),
  Object.freeze({
    id: "tournament-manager",
    name: "Tournament Manager",
    username: "wordii_tournament_bot",
    description: "Manage gaming tournaments",
    icon: "🏆",
    commands: ["/start","/help","/tournaments"]
  })
]);

export function searchBots(query = "") {
  const q = String(query)
    .trim()
    .toLowerCase()
    .replace(/^@/,"");

  return BOT_REGISTRY.filter(bot =>
    bot.name.toLowerCase().includes(q) ||
    bot.username.toLowerCase().includes(q)
  );
}

export function getBot(id) {
  return BOT_REGISTRY.find(bot => bot.id === id)
    || null;
}
