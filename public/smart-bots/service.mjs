export const BOT_SERVICES=Object.freeze({
 "xwordii-iq":Object.freeze({
  name:"Xwordii IQ",
  username:"xwordii_iq_bot",
  commands:["/start","/help","/about"],
  endpoint:"/bots/assistant"
 }),
 "tournament-manager":Object.freeze({
  name:"Tournament Manager",
  username:"wordii_tournament_bot",
  commands:["/start","/help","/tournaments"],
  endpoint:"/bots/tournaments"
 })
});

export function createBotService({
 auth,
 verifyAccess,
 request
}){
 return Object.freeze({

  async execute(botId,message){
   if(!Object.hasOwn(BOT_SERVICES,botId))
    throw new Error("UNKNOWN_BOT");

   if(typeof message!=="string" ||
      !message.trim() ||
      message.length>2000)
    throw new Error("INVALID_MESSAGE");

   await auth.authStateReady();

   const user=auth.currentUser;

   if(!user || user.isAnonymous ||
      !user.emailVerified)
    throw new Error("LOGIN_REQUIRED");

   const uid=user.uid;

   if(typeof verifyAccess!=="function" ||
      typeof request!=="function")
    throw new Error("SERVICE_NOT_READY");

   const access=await verifyAccess(user);

   if(auth.currentUser?.uid!==uid)
    throw new Error("SESSION_CHANGED");

   if(access?.uid!==uid ||
      access.allowed!==true ||
      access.reason!=="ACTIVE")
    throw new Error("ACCESS_DENIED");

   const payload=botId==="xwordii-iq"
    ?{message:message.trim()}
    :{action:message.trim()==="/tournaments"
       ?"listOpen":"help"};

   const result=await request(
    BOT_SERVICES[botId].endpoint,
    payload
   );

   if(auth.currentUser?.uid!==uid)
    throw new Error("SESSION_CHANGED");

   return result;
  }

 });
}
