import {BOT_CONFIG} from "./config.js";

const reserved=/^(wordii|xwordii|admin|official|support|system)/i;

export function validateBotDetails(input){

 if(!input||typeof input!=="object"){
  throw new Error("INVALID_BOT");
 }

 const name=String(input.name??"").trim();
 const username=String(input.username??"")
  .trim().toLowerCase();

 const welcome=String(input.welcome??"").trim();

 if(!name||name.length>40||
 reserved.test(name.normalize("NFKC"))){
  throw new Error("INVALID_BOT_NAME");
 }

 if(!/^[a-z0-9_]{5,30}$/.test(username)||
 reserved.test(username)){
  throw new Error("INVALID_BOT_USERNAME");
 }

 if(!welcome||welcome.length>500){
  throw new Error("INVALID_WELCOME");
 }

 const commands=input.commands??[];

 if(!Array.isArray(commands)||
 commands.length>BOT_CONFIG.maxCommandsPerBot){
  throw new Error("INVALID_COMMANDS");
 }

 const seen=new Set();

 const validated=commands.map(item=>{

  const command=String(item?.command??"")
   .trim().toLowerCase();

  const reply=String(item?.reply??"").trim();

  if(!/^\/[a-z0-9_]{1,30}$/.test(command)||
  ["/start","/help"].includes(command)||
  seen.has(command)||!reply||
  reply.length>1000){
   throw new Error("INVALID_COMMAND");
  }

  seen.add(command);

  return {command,reply};
 });

 return {
  name,username,welcome,
  commands:validated
 };
}

export function createBotRecord({
 verifiedUid,input,now=Date.now()
}){

 if(typeof verifiedUid!=="string"||
 !/^[A-Za-z0-9_-]{1,128}$/.test(verifiedUid)||
 ["__proto__","constructor","prototype"]
 .includes(verifiedUid)){
  throw new Error("INVALID_OWNER");
 }

 return {
  ...validateBotDetails(input),
  id:crypto.randomUUID(),
  ownerUid:verifiedUid,
  type:"CUSTOM_BOT",
  official:false,
  status:"DRAFT",
  moderationStatus:"PENDING",
  publicAccess:false,
  tokenHash:null,
  tokenVersion:0,
  createdAt:now,
  updatedAt:now,
  schemaVersion:1
 };
}
