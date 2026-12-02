import {BOTS} from "./registry.js";
import {botReply} from "./engine.js";

const input=document.getElementById("searchInput");
const results=document.getElementById("searchResults");

if(input && results){
 const list=document.createElement("div");
 results.before(list);

 function render(){
  const q=input.value.trim().toLowerCase();
  list.replaceChildren();
  if(!q)return;

  for(const bot of BOTS){
   if(!`${bot.name} ${bot.username}`.toLowerCase().includes(q))continue;

   const button=document.createElement("button");
   button.className="wd-bot-result";
   button.textContent=`${bot.icon} ${bot.name} · ${bot.username}`;
   button.onclick=()=>openBot(bot);
   list.append(button);
  }
 }
 input.addEventListener("input",render);
}

function openBot(bot){
 const sessionUID=botAccount();
 if(!sessionUID)return;

 const dialog=document.createElement("dialog");
 dialog.className="wd-bot-chat";

 dialog.innerHTML=`
 <header><button type="button">←</button>
 <strong></strong></header>
 <div class="wd-bot-messages"></div>
 <div class="wd-bot-commands"></div>
 <form>
 <input maxlength="1000" placeholder="Message">
 <button type="submit">Send</button>
 </form>`;

 dialog.querySelector("strong").textContent=bot.name;
 dialog.querySelector("header button").onclick=()=>dialog.close();

 const messages=dialog.querySelector(".wd-bot-messages");
 const commands=dialog.querySelector(".wd-bot-commands");
 const field=dialog.querySelector("input");

 const form=dialog.querySelector("form");
 const key=`wordii:bot:follow:${sessionUID}:${bot.id}`;
 let state=localStorage.getItem(key)||"new";
 let busy=false;
 const controls=document.createElement("div");
 controls.className="wd-bot-commands";
 dialog.insertBefore(controls,commands);
 function update(){
  controls.replaceChildren();
  form.hidden=commands.hidden=state!=="started";
  const action=(label,fn)=>{const b=document.createElement("button");b.textContent=label;b.onclick=fn;controls.append(b);};
  if(state==="new") action("FOLLOW BOT",()=>change("followed"));
  else if(state==="followed"||state==="stopped") action("START",()=>{change("started");send("/start");});
  else action("Stop Bot",()=>change("stopped"));
  if(state!=="new") action("Delete Chat",()=>{if(confirm("Delete local bot chat history?")){localStorage.removeItem(botHistoryKey(bot));messages.replaceChildren();renderRecentBots();}});
 }
 function change(next){if(botAccount()!==sessionUID)return;localStorage.setItem(key,next);state=next;update();renderRecentBots();}
 update();

 function add(text,role,restore=false){
  const msg=document.createElement("div");
  msg.className=role;
  msg.textContent=text;
  messages.append(msg);
  if(!restore && botAccount()===sessionUID){
 saveBotHistory(bot,text,role);
 renderRecentBots();
}

  messages.scrollTop=messages.scrollHeight;
 }

 async function send(text){
  if(state!=="started"||busy||!text.trim()||botAccount()!==sessionUID)return;
  busy=true;
  add(text,"user");
  try{
   const reply=await botReply(bot.id,text);
   if(botAccount()===sessionUID && state==="started" && dialog.open)add(reply,"bot");
  }catch{
   add("Bot temporarily unavailable.","bot");
  }finally{
   busy=false;
  }
 }

 for(const command of bot.commands){
  const button=document.createElement("button");
  button.textContent=command.toUpperCase();
  button.onclick=()=>send("/"+command);
  commands.append(button);
 }

 dialog.querySelector("form").onsubmit=e=>{
  e.preventDefault();
  if(busy)return;
  const text=field.value;
  field.value="";
  send(text);
 };

 dialog.addEventListener("close",()=>dialog.remove());
 document.body.append(dialog);
 dialog.showModal();
 for(const item of readBotHistory(bot)){
  add(item.text,item.role,true);
 }

}

// WORDII_BOT_HISTORY_V3
function botAccount(){
 return globalThis.wordiiBotAccountUID || null;
}

function botHistoryKey(bot){
 const uid=botAccount();
 return uid ? `wordii:bot:v3:${uid}:${bot.id}` : null;
}

function readBotHistory(bot){
 const key=botHistoryKey(bot);
 if(!key)return [];
 try{
  return JSON.parse(localStorage.getItem(key)||"[]");
 }catch{
  return [];
 }
}

function saveBotHistory(bot,text,role){
 const key=botHistoryKey(bot);
 if(!key)return;
 try{
  const history=readBotHistory(bot);
  history.push({text,role,time:Date.now()});
  localStorage.setItem(
   key,JSON.stringify(history.slice(-150))
  );
 }catch{}
}


// WORDII_RECENT_BOTS_V4
function renderRecentBots(){
 const chatList=document.getElementById("chatList");
 if(!chatList)return;

 let panel=document.getElementById("wordiiRecentBots");

 if(!panel){
  panel=document.createElement("section");
  panel.id="wordiiRecentBots";
  chatList.before(panel);
 }

 panel.replaceChildren();

 if(!botAccount())return;

 const recent=BOTS.map(bot=>({
  bot,history:readBotHistory(bot)
 })).filter(x=>x.history.length || localStorage.getItem(`wordii:bot:follow:${botAccount()}:${x.bot.id}`))
 .sort((a,b)=>
  (b.history.at(-1)?.time||0)-(a.history.at(-1)?.time||0)
 );

 if(!recent.length)return;

 const heading=document.createElement("small");
 heading.textContent="RECENT BOTS";
 panel.append(heading);

 for(const item of recent){
  const button=document.createElement("button");
  button.className="wd-bot-result";

  const title=document.createElement("strong");
  title.textContent=item.bot.icon+" "+item.bot.name;

  const preview=document.createElement("div");
  preview.textContent=String(
   item.history.at(-1)?.text || "Followed bot"
  ).slice(0,80);

  button.append(title,preview);
  button.onclick=()=>openBot(item.bot);
  panel.append(button);
 }
}

document.addEventListener(
 "wordii-bot-account-changed",()=>{
  document.querySelectorAll(".wd-bot-chat")
   .forEach(dialog=>dialog.close());
  renderRecentBots();
 }
);

renderRecentBots();
