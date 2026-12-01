import {assistantReply} from './assistant.js';
import {startQuiz,quizAnswer} from './quiz.js';
const $=id=>document.getElementById(id);
$('ask').onsubmit=e=>{e.preventDefault();$('answer').textContent=assistantReply($('message').value);};
$('start').onclick=()=>{$('question').textContent=startQuiz();$('choices').hidden=false;};
for(const letter of 'ABCD'){const b=document.createElement('button');b.textContent=letter;b.onclick=()=>{const r=quizAnswer(letter);if(r)$('question').textContent=r;if(!r||r.includes('Quiz complete!'))$('choices').hidden=true;};$('choices').append(b);}
$('run').onclick=()=>{const c=$('command').value.trim().toLowerCase();$('result').textContent=/^\/[a-z0-9_]{1,30}$/.test(c)&&c===$('try').value.trim().toLowerCase()?$('reply').value:'Invalid or unknown command';};
