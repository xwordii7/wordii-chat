const questions=[
 ["Which is the largest planet?",
 ["Earth","Jupiter","Mars","Venus"],1],

 ["What is 12 × 8?",
 ["86","92","96","108"],2],

 ["Which planet is called the Red Planet?",
 ["Mars","Earth","Saturn","Mercury"],0],

 ["How many sides does a hexagon have?",
 ["4","5","6","8"],2],

 ["Which language runs in web browsers?",
 ["JavaScript","SQL","C","Assembly"],0]
];

let session=null;

function showQuestion(){
 const q=questions[session.index];

 return `Question ${session.index+1}/${questions.length}\n\n`
 +q[0]+"\n\n"
 +q[1].map((v,i)=>
  String.fromCharCode(65+i)+". "+v
 ).join("\n")
 +"\n\nReply A, B, C or D.";
}

export function startQuiz(){
 session={index:0,score:0};
 return showQuestion();
}

export function resetQuiz(){
 session=null;
}

export function quizAnswer(text){
 if(!session)return null;

 const answer=text.trim().toUpperCase();

 if(!/^[ABCD]$/.test(answer)){
  return null;
 }

 const correct=questions[session.index][2];
 const chosen=answer.charCodeAt(0)-65;
 const right=chosen===correct;

 if(right)session.score++;

 const feedback=right
  ?"Correct! +1 point"
  :"Correct answer: "+
   questions[session.index][1][correct];

 session.index++;

 if(session.index===questions.length){
  const score=session.score;
  session=null;

  return feedback+
   `\n\nQuiz complete!\nScore: ${score}/${questions.length}`
   +"\nType /quiz to play again.";
 }

 return feedback+"\n\n"+showQuestion();
}
