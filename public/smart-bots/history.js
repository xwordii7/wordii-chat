import {getBot} from "./registry.js";

export function createBotHistory(uid,storage=localStorage) {

  if(typeof uid!=="string" || !uid.trim()) {
    throw new Error("Login required");
  }

  function key(id) {
    if(!getBot(id)) throw new Error("Unknown bot");
    return "wordii.bot.history.v1:"+uid+":"+id;
  }

  function read(id) {
    try {
      const data=JSON.parse(
        storage.getItem(key(id)) || "[]"
      );
      return Array.isArray(data)?data:[];
    } catch {
      return [];
    }
  }

  function append(id,role,text) {
    if(!["user","bot"].includes(role)) {
      throw new Error("Invalid message role");
    }

    const message=String(text).trim().slice(0,2000);

    if(!message) return;

    const history=read(id);

    history.push({
      role,
      text:message,
      createdAt:Date.now()
    });

    storage.setItem(
      key(id),
      JSON.stringify(history.slice(-200))
    );
  }

  function clear(id) {
    storage.removeItem(key(id));
  }

  return {read,append,clear};
}
