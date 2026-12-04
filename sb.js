const SB_URL='https://bajvnjdxhcezlglgvsxt.supabase.co';
const SB_KEY='sb_publishable_Y0C_29XlAca8El93eSpaNw_IJI71MeC';
const SKEY='qimmaty_session_v1';
function getSession(){try{return JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){return null}}
function setSession(s){s?localStorage.setItem(SKEY,JSON.stringify(s)):localStorage.removeItem(SKEY)}
async function refreshIfNeeded(){
  const s=getSession(); if(!s) return null;
  if(s.expires_at && s.expires_at*1000-Date.now()>60000) return s;
  const r=await fetch(SB_URL+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.refresh_token})});
  if(!r.ok){setSession(null);return null}
  const n=await r.json(); setSession(n); return n;
}
async function api(path,opts={}){
  const s=await refreshIfNeeded();
  const h={apikey:SB_KEY,'Content-Type':'application/json'};
  if(s) h.Authorization='Bearer '+s.access_token;
  Object.assign(h,opts.headers||{});
  const r=await fetch(SB_URL+path,{method:opts.method||'GET',headers:h,body:opts.body?JSON.stringify(opts.body):undefined});
  const t=await r.text(); let j=null; try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok) throw new Error((j&&(j.message||j.msg||j.error_description))||('HTTP '+r.status));
  return j;
}
async function signUp(email,password,name){
  const r=await fetch(SB_URL+'/auth/v1/signup',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({email,password,data:{display_name:name}})});
  const j=await r.json(); if(!r.ok) throw new Error(j.msg||j.message||j.error_description||'فشل التسجيل');
  if(!j.access_token) throw new Error('الحساب اتعمل بس لازم تأكيد إيميل. كلم الإدارة.');
  setSession(j);
  await api('/rest/v1/profiles',{method:'POST',body:{id:j.user.id,display_name:name,role:'student'},headers:{Prefer:'resolution=ignore-duplicates'}});
  return j;
}
async function signIn(email,password){
  const r=await fetch(SB_URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({email,password})});
  const j=await r.json(); if(!r.ok) throw new Error('الإيميل أو الباسورد غلط');
  setSession(j); return j;
}
function signOut(){setSession(null)}
async function myProfile(){const s=getSession(); if(!s) return null; const r=await api('/rest/v1/profiles?id=eq.'+s.user.id+'&select=*'); return r[0]||null}
