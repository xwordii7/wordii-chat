export function getCustomBotReply(bot,message){

 if(!bot||
 typeof message!=="string"||
 message.length>1000){
  throw new Error("INVALID_MESSAGE");
 }

 const text=message.trim().toLowerCase();

 if(text==="/start"){
  return bot.welcome;
 }

 if(text==="/help"){
  return [
   "/start",
   "/help",
   ...bot.commands.map(c=>c.command)
  ].join("\n");
 }

 const command=bot.commands.find(
  c=>c.command===text
 );

 return command
  ?command.reply
  :"Unknown command. Type /help.";
}
