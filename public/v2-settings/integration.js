import {changeAccountPassword}
from "./password-change.js";

function openPassword(){
 const d=document.createElement("dialog");
 d.className="wd-password-v2";

 d.innerHTML=`
 <button class="back" type="button">← Back</button>
 <h1>Password & Security</h1>
 <p>Change your account password</p>
 <form>
 <label>Current password</label>
 <input type="password" autocomplete="current-password" required>
 <label>New password</label>
 <input type="password" autocomplete="new-password" minlength="8" required>
 <label>Confirm new password</label>
 <input type="password" autocomplete="new-password" minlength="8" required>
 <button type="submit">Update password</button>
 <p role="status" aria-live="polite"></p>
 </form>`;

 d.querySelector(".back").onclick=()=>d.close();

 d.querySelector("form").onsubmit=async e=>{
  e.preventDefault();

  const fields=d.querySelectorAll("input");
  const status=d.querySelector('[role="status"]');
  const button=d.querySelector('[type="submit"]');

  button.disabled=true;

  try{
   await changeAccountPassword(
    fields[0].value,
    fields[1].value,
    fields[2].value
   );

   fields.forEach(f=>f.value="");
   status.textContent="Password updated successfully.";

  }catch(error){
   status.textContent=error.code
    ? "Unable to update password. Check your current password and try again."
    : error.message;
  }finally{
   button.disabled=false;
  }
 };

 d.addEventListener("close",()=>d.remove());
 document.body.append(d);
 d.showModal();
}

function mount(){
 const body=document.getElementById("settingsBody");
 if(!body)return;

 if(document.getElementById("wdPasswordV2"))return;

 const button=document.createElement("button");
 button.id="wdPasswordV2";
 button.className="wd-security-row";
 button.textContent="🔒 Password & Security  ›";
 button.onclick=openPassword;

 body.prepend(button);
}

const body=document.getElementById("settingsBody");

if(body){
 new MutationObserver(mount).observe(body,{
  childList:true
 });
 mount();
}
