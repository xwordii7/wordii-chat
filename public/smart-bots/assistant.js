import {calculate} from "./calculator.js";

export function assistantReply(message){

 const text=message.trim().toLowerCase();

 if(!text)return "Please type a message.";

 if(/^(hi|hello|hey|namaste|hlo)[!. ]*$/.test(text)){
  return "Hello! Welcome to Wordii Assistant.\n\nHow can I help you today?";
 }

 if(text==="/about"||
 /^(who are you|tum kaun ho|aap kaun ho)\??$/.test(text)){
  return "I am Wordii Assistant, a rule-based digital assistant from Xwordii IQ.";
 }

 if(text==="/features"){
  return "Available features:\n\n• Calculator\n• Study guidance\n• App help\n• Date and time\n• Privacy guidance";
 }

 if(text.startsWith("/calc ")){
  return calculate(text);
 }

 if(/^-?\d+(\.\d+)?\s*[+\-*/]\s*-?\d+(\.\d+)?$/.test(text)){
  return calculate("/calc "+text);
 }

 if(["time","/time","time kya hua"].includes(text)){
  return "Current device time: "+
   new Date().toLocaleTimeString();
 }

 if(["date","/date","aaj ki date"].includes(text)){
  return "Today's date: "+
   new Date().toLocaleDateString();
 }

 if(["study","/study","padhai"].includes(text)){
  return "Study tips:\n\n1. Understand the topic.\n2. Make short notes.\n3. Practice questions.\n4. Revise regularly.\n5. Take regular breaks.";
 }

 if(["privacy","/privacy","safety"].includes(text)){
  return "Never share your passwords, OTPs or sensitive personal information with bots.";
 }

 if(["support","/support","help me"].includes(text)){
  return "Open Wordii Support from the Bots directory for account and app assistance.";
 }

 if(["thanks","thank you","dhanyavad"].includes(text)){
  return "You're welcome!";
 }

 return "I am currently a basic rule-based assistant. Advanced AI is not connected yet.\n\nType /features to explore available tools.";
}
