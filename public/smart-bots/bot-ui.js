import {createBotHistory} from "./history.js";
import { searchBots, getBot } from "./registry.js";
import { createBotState } from "./bot-state.js";

export function openSmartBots({uid,isSessionValid,botId=null}) {

  const store = createBotState(uid);
  const history = createBotHistory(uid);

  document.getElementById("wdSmartBotScreen")?.remove();

  const screen = document.createElement("section");
  screen.id = "wdSmartBotScreen";
  screen.dataset.accountUid = uid;

  document.body.append(screen);

  function valid() {
    if (!isSessionValid()) {
      screen.remove();
      return false;
    }
    return true;
  }

  function element(tag,text,parent,cls) {
    const el=document.createElement(tag);
    if(text) el.textContent=text;
    if(cls) el.className=cls;
    parent.append(el);
    return el;
  }

  function button(text,parent,action) {
    const b=element("button",text,parent);
    b.type="button";
    b.onclick=()=>{
      if(valid()) action();
    };
    return b;
  }

  function header(title,back) {
    screen.replaceChildren();
    const h=element("header","",screen);
    button("←",h,back);
    element("strong",title,h);
  }

  function searchPage() {
    if(!valid()) return;

    header("Smart Bots",()=>screen.remove());

    const input=element("input","",screen);
    input.placeholder="Search bot username...";
    input.type="search";

    const results=element("div","",screen,"wd-bot-results");

    function render() {
      if(!valid()) return;
      results.replaceChildren();

      for(const bot of searchBots(input.value)) {
        const row=button(
          bot.icon+"  "+bot.name+"\n@"+bot.username,
          results,
          ()=>chatPage(bot.id)
        );
        row.className="wd-bot-result";
      }
    }

    input.oninput=render;
    render();
  }

  function chatPage(id) {
    if(!valid()) return;

    const bot=getBot(id);
    if(!bot) return;

    const state=store.status(id);

    header(bot.icon+" "+bot.name,searchPage);

    element("small","@"+bot.username,screen);

    const log=element("div","",screen,"wd-bot-log");

    for(const message of history.read(id)) {
      element(
        "div",message.text,log,
        message.role==="user"
          ?"wd-bot-own":"wd-bot-message"
      );
    }

    function reply(text,save=false) {
      element("div",text,log,"wd-bot-message");
      if(save) history.append(id,"bot",text);
      log.scrollTop=log.scrollHeight;
    }

    const actions=element("div","",screen,"wd-bot-actions");

    if(state.blocked) {
      reply("This bot is blocked.");
      button("UNBLOCK",actions,()=>{
        store.block(id,false);
        document.dispatchEvent(new Event("wordii-bots-changed"));
        chatPage(id);
      });
      return;
    }

    if(!state.followed) {
      reply(bot.description);
      button("FOLLOW BOT",actions,()=>{
        store.follow(id);
        document.dispatchEvent(new Event("wordii-bots-changed"));
        chatPage(id);
      });
      return;
    }

    if(!state.started) {
      reply("Tap START to begin.");
      button("START",actions,()=>{
        store.start(id);
        document.dispatchEvent(new Event("wordii-bots-changed"));
        chatPage(id);
      });
    } else {
      reply("Welcome to "+bot.name+"!");

      for(const command of bot.commands) {
        button(command,actions,()=>{
          if(!store.status(id).started) return;

          element("div",command,log,"wd-bot-own");
          history.append(id,"user",command);

          if(command==="/help") {
            reply(bot.commands.join(" · "),true);
          } else if(command==="/about") {
            reply(bot.description,true);
          } else if(command==="/start") {
            reply("Bot started.",true);
          } else {
            reply("Server connection unavailable.",true);
          }
        });
      }

      button("STOP BOT",actions,()=>{
        store.stop(id);
        document.dispatchEvent(new Event("wordii-bots-changed"));
        chatPage(id);
      });
    }

    button(state.muted?"UNMUTE":"MUTE",actions,()=>{
      store.mute(id,!state.muted);
      chatPage(id);
    });

    button("REPORT BOT",actions,()=>{
      if(!valid()) return;

      const panel=document.createElement("div");
      panel.className="wd-bot-report";

      const title=document.createElement("strong");
      title.textContent="Report "+bot.name;

      const reason=document.createElement("select");

      for(const item of [
        "Spam",
        "Harassment",
        "Unsafe content",
        "Scam or fraud",
        "Other"
      ]) {
        const option=document.createElement("option");
        option.value=item;
        option.textContent=item;
        reason.append(option);
      }

      const notice=document.createElement("p");
      notice.textContent=
        "Online reporting is currently unavailable. "+
        "You can block this bot.";

      panel.append(title,reason,notice);

      button("BLOCK BOT",panel,()=>{
        store.block(id,true);
        document.dispatchEvent(
          new Event("wordii-bots-changed")
        );
        chatPage(id);
      });

      button("CANCEL",panel,()=>panel.remove());

      screen.querySelector(".wd-bot-report")?.remove();
      screen.append(panel);
    });

    button("DELETE CHAT",actions,()=>{
      if(!confirm("Delete this bot chat history?")) return;
      history.clear(id);
      chatPage(id);
    });

    button("BLOCK BOT",actions,()=>{
      store.block(id,true);
        document.dispatchEvent(new Event("wordii-bots-changed"));
      chatPage(id);
    });
  }

  if(botId && getBot(botId)) chatPage(botId);
  else searchPage();

  return ()=>screen.remove();
}
