import {createBotState} from "./bot-state.js";

export function renderFollowedBots({
  container,uid,isSessionValid,onOpen
}) {

  container.replaceChildren();

  if(!isSessionValid()) return;

  const store=createBotState(uid);

  for(const bot of store.list()) {

    const row=document.createElement("button");
    row.type="button";
    row.className="wd-followed-bot";

    const avatar=document.createElement("span");
    avatar.className="wd-followed-avatar";
    avatar.textContent=bot.icon;

    const info=document.createElement("span");

    const name=document.createElement("strong");
    name.textContent=bot.name;

    const detail=document.createElement("small");
    detail.textContent=bot.state.started
      ? "Bot · Active"
      : "Bot · Tap to start";

    info.append(name,detail);
    row.append(avatar,info);

    row.onclick=()=>{
      if(isSessionValid()) onOpen(bot.id);
    };

    container.append(row);
  }
}
