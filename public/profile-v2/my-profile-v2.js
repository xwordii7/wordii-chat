(()=>{
const $=s=>document.querySelector(s);
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const page=document.createElement('section');page.id='wordiiMyProfileV2';page.className='hidden';
page.innerHTML='<header class="wmp-head"><button id="wmpBack" type="button" aria-label="Back">←</button><b>Wordii <em>Chat</em></b><button id="wmpSettings" type="button" aria-label="Settings">⚙</button></header><main id="wmpContent"></main>';
document.body.appendChild(page);
const adminAsset='profile-v2/admin-avatar.jpg';
function show(){
 const d=window.wordiiProfileV2Data?.();if(!d){alert('Open You / Settings first');return;}
 const banner=d.banner
  ? "background:"+d.banner
  : (d.admin ? "background-image:url('profile-v2/admin-banner.jpg')" : "");
 const avatar=d.avatar&&/^(data:image\/|https:\/\/)/.test(d.avatar)
  ? `<img src="${escapeHTML(d.avatar)}" alt="Profile picture">`
  : d.admin
  ? `<img src="${adminAsset}" alt="Admin profile picture">`
  : `<span>${escapeHTML((d.name||'?').slice(0,1).toUpperCase())}</span>`;
 $('#wmpContent').innerHTML=`
 <div class="wmp-cover" style="${escapeHTML(banner)}"></div>
 <div class="wmp-avatar">${avatar}</div>
 <div class="wmp-inner wmp-premium-v10 wd-v2-profile">
  <div class="wmp-identity">
   <div class="wmp-name-area"><h1>${escapeHTML(d.name)}</h1>
    <div class="wmp-badges" hidden>${d.admin===true?'<img class="wordii-admin-badge profile" src="/assets/badges/admin.svg" alt="Admin" title="Wordii Chat Administrator">':''}</div>
   </div>
   <span class="wmp-level-seat">${d.admin?'<img class="wmp-level-character" src="profile-v2/admin-level-character.png" alt="Xwordii character">':''}<span>✦ Lv. ${Number(d.level)||1}</span></span>
  </div>
  <div class="wmp-handle">${escapeHTML(d.username)}</div>
  <div class="wmp-presence">${d.online?'● Online':'Last seen recently'}</div>
  <div class="profile-stats">
<article><strong>${Number(d.level)||1}</strong><small>Level</small></article>
<article><strong>${Number(d.points)||0}</strong><small>XP</small></article>
<article><strong>${Number(d.followers)||0}</strong><small>Followers</small></article>
<article><strong>—</strong><small>Posts</small></article>
</div>
  <div class="wmp-actions"><button data-wmp-go="edit">✎ Edit Profile</button><button data-wmp-go="invite">↗ Share Profile</button></div>
  <p class="wmp-bio">${escapeHTML(d.bio||'Add a bio')}</p>
  <button type="button" class="wmp-followers" data-wmp-go="followers">👥 ${Number(d.followers)||0} followers · View list</button>
  <div class="wmp-meta">🌍 ${d.isPublic?'Public':'Private'} account</div>
  <div class="wmp-meta">📍 ${escapeHTML(d.location||'India')}${d.admin?'　🔗 wordii-hub.web.app':''}</div>
  <div class="wmp-quick"><button data-wmp-go="points"><i>▂▅▇</i>Level</button><button data-wmp-go="points"><i>✪</i>Points</button></div>

  <div class="wmp-tabs profile-tabs">
<button class="active" data-wmp-tab="overview">Overview</button>
<button data-wmp-tab="posts">Posts</button>
<button data-wmp-tab="followers">Followers</button>
<button data-wmp-tab="settings">Settings</button>
</div><div id="wmpPanel" class="wmp-panel">Posts publishing is not enabled yet.</div>
 </div>`
 window.wordiiLevelCharacterForCurrent?.().then(png=>{
   if(!png||page.classList.contains('hidden'))return;
   const badge=page.querySelector('.wmp-level-seat');if(!badge)return;
   badge.querySelector('.wmp-level-character')?.remove();
   const image=document.createElement('img');image.className='wmp-level-character';image.src=png;image.alt='Level character';badge.prepend(image);
 });
 page.classList.remove('hidden');
 const badgeContainer=page.querySelector('.wmp-badges');
 window.wordiiVerifyV2Admin?.().then(allowed=>{
  if(allowed===true && badgeContainer?.isConnected
     && !page.classList.contains('hidden')){
   badgeContainer.hidden=false;
  }
 });

 $('#wmpPanel').textContent=d.bio||'Add a bio';
}
function hide(){page.classList.add('hidden')}
$('#wmpBack').onclick=hide;$('#wmpSettings').onclick=()=>{
 hide();
 document.getElementById('menuSettings')?.click();
 };
document.addEventListener('click',e=>{
 if(e.target.closest('#wordiiMyProfileOpen, [data-wd-settings="myprofile"]')){e.preventDefault();e.stopPropagation();show();return}
 const tab=e.target.closest('[data-wmp-tab]');if(tab){tab.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===tab));if(tab.dataset.wmpTab==='followers'){
 hide();
 document.querySelector('#profile [data-go="followers"]')?.click();
 }else if(tab.dataset.wmpTab==='settings'){
 hide();
 document.getElementById('menuSettings')?.click();
 }else if(tab.dataset.wmpTab==='overview'){
 const d=window.wordiiProfileV2Data?.();
 $('#wmpPanel').textContent=d?.bio||'Add a bio';
 }else if(tab.dataset.wmpTab==='posts'){window.WordiiPosts?.render();}else{$('#wmpPanel').textContent=tab.dataset.wmpTab==='status'?'Your statuses are available in the Status section.':'Your profile settings remain in You / Settings.';}return}
 const go=e.target.closest('[data-wmp-go]');if(go){hide();document.querySelector('#profile [data-go="'+go.dataset.wmpGo+'"]')?.click();}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!page.classList.contains('hidden'))hide();if((e.key==='Enter'||e.key===' ')&&document.activeElement?.id==='wordiiMyProfileOpen'){e.preventDefault();show()}});
})();
