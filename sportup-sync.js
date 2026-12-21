/* Sport Up shared results — Supabase Auth + Data API */
(function(){
'use strict';
const base="https://ddlzmmzfgowxbrzkneqg.supabase.co", key="sb_publishable_xqvLlQkFRLwtT3ifoOY5bA_myHZ5Uyv", sk='sportup-auth-session-v1';
let session=null, refreshPromise=null;
try{session=JSON.parse(localStorage.getItem(sk)||'null')}catch(e){}
function save(s){session=s;try{if(s)localStorage.setItem(sk,JSON.stringify(s));else localStorage.removeItem(sk)}catch(e){}}
async function request(path,opt={}){
  const r=await fetch(base+path,{...opt,headers:{apikey:key,'Content-Type':'application/json',...(opt.headers||{})}});
  const body=await r.text();let data=null;try{data=body?JSON.parse(body):null}catch(e){}
  if(!r.ok)throw Error(data?.msg||data?.message||data?.error_description||('Errore '+r.status));
  return data;
}
async function token(){
  if(!session)return null;
  if(session.expires_at>Date.now()/1000+60)return session.access_token;
  if(!session.refresh_token){save(null);return null}
  if(!refreshPromise)refreshPromise=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})}).then(s=>{save(s);return s.access_token}).catch(()=>{save(null);return null}).finally(()=>{refreshPromise=null});
  return refreshPromise;
}
async function isAdmin(){
  const t=await token();if(!t)return false;
  try{return (await request('/rest/v1/rpc/sportup_is_admin',{method:'POST',headers:{Authorization:'Bearer '+t},body:'{}'}))===true}catch(e){return false}
}
async function signIn(email,password,signup){
  const path=signup?'/auth/v1/signup?redirect_to='+encodeURIComponent(location.origin+location.pathname):'/auth/v1/token?grant_type=password';
  const s=await request(path,{method:'POST',body:JSON.stringify({email,password})});
  if(!s.access_token)return false;
  save(s);if(!await isAdmin()){save(null);throw Error('Questo account non è autorizzato alla gestione.')}return true;
}
async function signOut(){
  const t=await token();if(t)try{await request('/auth/v1/logout',{method:'POST',headers:{Authorization:'Bearer '+t}})}catch(e){}
  save(null);
}
function canonical(m){
  const a=m.a.slice().sort(),b=m.b.slice().sort(),flip=a.join('|')>b.join('|');
  return JSON.stringify([m.date||'',flip?b:a,flip?a:b,flip?m.sets.map(s=>[s[1],s[0]]):m.sets]);
}
async function id(m){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(m)));
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function list(){
  const all=[];let offset=0;
  while(true){
    const rows=await request('/rest/v1/sportup_lunch_matches?select=id,match_data&order=created_at.asc,id.asc&limit=500&offset='+offset);
    all.push(...rows.map(x=>x.match_data));if(rows.length<500)break;offset+=rows.length;
  }return all;
}
async function insert(m){
  const t=await token();if(!t||!await isAdmin())throw Error('Accedi come amministratore prima di salvare.');
  const data={date:m.date||'',a:m.a,b:m.b,sets:m.sets,winner:m.winner,sameA:!!m.sameA,sameB:!!m.sameB,mvp:m.mvp||'',weights:m.weights||{},editorial:m.editorial||null};
  await request('/rest/v1/sportup_lunch_matches',{method:'POST',headers:{Authorization:'Bearer '+t,Prefer:'return=minimal'},body:JSON.stringify({id:await id(m),match_data:data})});
}
function localMatches(){
  try{const s=JSON.parse(localStorage.getItem('sportup-padel-lunch-finals-20261216')||'null');return Array.isArray(s?.matches)?s.matches:[]}catch(e){return []}
}
window.SportUpSync={list,insert,isAdmin,localMatches,canonical};
const panel=document.getElementById('syncAuth'),form=document.getElementById('syncAuthForm'),status=document.getElementById('syncAuthStatus'),management=document.getElementById('syncManagement');
async function updateAuth(){
  const admin=await isAdmin();form.hidden=admin;management.hidden=!admin;
  document.getElementById('matchForm').hidden=!admin;
  document.dispatchEvent(new CustomEvent('sportup-auth',{detail:{admin}}));
}
let signup=false;
document.getElementById('syncSignup').onclick=function(){
  signup=!signup;document.getElementById('syncAuthSubmit').textContent=signup?'CREA ACCOUNT':'ACCEDI';
  this.textContent=signup?'Hai già un account? Accedi':'Primo accesso? Crea account';
  document.getElementById('syncPassword').autocomplete=signup?'new-password':'current-password';
};
form.onsubmit=async function(e){
  e.preventDefault();const email=document.getElementById('syncEmail').value.trim(),pw=document.getElementById('syncPassword').value;
  const btn=document.getElementById('syncAuthSubmit');btn.disabled=true;status.textContent='Attendi…';
  try{
    const ok=await signIn(email,pw,signup);
    document.getElementById('syncPassword').value='';
    status.textContent=ok?'Accesso amministratore effettuato.':'Controlla la tua email per confermare l’account, poi torna qui e accedi.';
    if(!ok&&signup)document.getElementById('syncSignup').click();
    await updateAuth();
  }catch(err){status.textContent=err.message}finally{btn.disabled=false}
};
document.getElementById('syncLogout').onclick=async function(){await signOut();status.textContent='Sei uscito.';await updateAuth()};
updateAuth().catch(()=>{status.textContent='Impossibile verificare l’accesso.'});
})();
