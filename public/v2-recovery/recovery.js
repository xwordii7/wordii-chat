import {getAuth,sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

document.addEventListener("click",event=>{
 const link=event.target.closest("#forgotLink");
 if(!link)return;

 event.preventDefault();
 event.stopImmediatePropagation();

 if(document.querySelector(".wd-recovery"))return;

 const d=document.createElement("dialog");
 d.className="wd-recovery";

 d.innerHTML=`
 <button class="back" type="button">← Back to login</button>
 <img src="./assets/logo/wordii-logo.png" alt="Wordii Chat">
 <h1>Forgot password?</h1>
 <p>Recover your Wordii Chat account.</p>
 <form>
 <label for="wdRecoveryEmail">Registered email</label>
 <input id="wdRecoveryEmail" type="email"
 autocomplete="email" required>
 <button type="submit">Send reset link</button>
 <p role="status" aria-live="polite"></p>
 </form>`;

 d.querySelector(".back").onclick=()=>d.close();

 d.querySelector("form").onsubmit=async e=>{
  e.preventDefault();

  const email=d.querySelector("input").value.trim();
  const status=d.querySelector('[role="status"]');
  const button=d.querySelector('[type="submit"]');

  button.disabled=true;

  try{
   await sendPasswordResetEmail(getAuth(),email);
   status.textContent=
    "If the account is eligible, check your email for a password reset link.";
  }catch(error){
   status.textContent=
    error.code==="auth/user-not-found"
    ? "If the account is eligible, check your email for a password reset link."
    : "Unable to send the request. Please try again later.";
  }finally{
   button.disabled=false;
  }
 };

 d.addEventListener("close",()=>d.remove());
 document.body.append(d);
 d.showModal();

},true);
