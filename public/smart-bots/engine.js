import {assistantReply} from "./assistant.js";
import {startQuiz,quizAnswer,resetQuiz} from "./quiz.js";
import {supportReply} from "./support.js";
import {calculate} from "./calculator.js";
import {getBot} from "./registry.js";

export async function botReply(botId,message){

  const bot=getBot(botId);

  if(!bot){
    throw new Error("BOT_NOT_FOUND");
  }

  if(typeof message!=="string" ||
     message.length>1000){
    throw new Error("INVALID_MESSAGE");
  }

  const text=message.trim().toLowerCase();

  if(text==="/start"){
    resetQuiz();
    return `Welcome to ${bot.name}!\n\n${bot.description}\n\nType /help to see commands.`;
  }

  if(text==="/help"){
    return bot.commands.map(
      command=>"/"+command
    ).join("\n");
  }

  if(botId==="wordii_gaming"){
    if(text==="/quiz")return startQuiz();

    const answer=quizAnswer(text);
    if(answer!==null)return answer;


    if(text==="/dice"){
      const n=crypto.getRandomValues(
        new Uint32Array(1)
      )[0];

      return "🎲 Dice: "+(n%6+1);
    }

    if(text==="/quiz"){
      return "Quiz: Which planet is known as the Red Planet?\nA. Earth\nB. Mars\nC. Venus";
    }

    if(text==="b" || text==="mars"){
      return "Correct! Mars is the Red Planet.";
    }
  }

  if(botId==="wordii_support"){
    const answer=supportReply(text);
    if(answer!==null)return answer;


    if(text==="/privacy"){
      return "Never share your password or OTP with anyone, including bots.";
    }

    if(text==="/contact"){
      return "Official support: officialwordii@gmail.com";
    }
  }

  if(botId==="wordii_ai"){
    if(text.startsWith("/calc")){
      return calculate(text);
    }

    return assistantReply(message);
  }

  if(botId==="wordii_studio"){
    return "Bot creation service is not available yet. Type /help.";
  }

  return "Unknown command. Type /help.";
}
