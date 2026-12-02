import { getBot } from "./registry.js";

export function createBotState(uid, storage = localStorage) {

  if (typeof uid !== "string" || !uid.trim()) {
    throw new Error("Login required");
  }

  const key = "wordii.smartbots.v1:" + uid;

  function read() {
    try {
      return JSON.parse(storage.getItem(key) || "{}") || {};
    } catch {
      return {};
    }
  }

  function update(id, changes) {
    if (!getBot(id)) {
      throw new Error("Unknown bot");
    }

    const data = read();

    data[id] = {
      ...data[id],
      ...changes,
      updatedAt: Date.now()
    };

    storage.setItem(key, JSON.stringify(data));
    return data[id];
  }

  function status(id) {
    return read()[id] || {
      followed: false,
      started: false,
      muted: false,
      blocked: false
    };
  }

  return {
    status,

    follow(id) {
      if (status(id).blocked) {
        throw new Error("Bot is blocked");
      }
      return update(id,{followed:true});
    },

    start(id) {
      const bot = status(id);

      if (!bot.followed || bot.blocked) {
        throw new Error("Follow and unblock bot first");
      }

      return update(id,{started:true});
    },

    stop(id) {
      return update(id,{started:false});
    },

    mute(id,value=true) {
      return update(id,{muted:!!value});
    },

    block(id,value=true) {
      return update(id,{
        blocked:!!value,
        started:false
      });
    },

    list() {
      return Object.entries(read())
        .filter(([id,state]) =>
          getBot(id) && state.followed && !state.blocked
        )
        .map(([id,state]) => ({
          ...getBot(id),
          state
        }));
    }
  };
}
