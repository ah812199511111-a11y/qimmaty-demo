const app=document.getElementById('app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let ME=null;
function msg(t,ok){return '<div class="notice" style="'+(ok?'':'border-color:#f87171')+'">'+esc(t)+'</div>'}
async function loadMe(){ME=getSession()?await myProfile().catch(()=>null):null; renderNav()}
function renderNav(){
  const n=document.getElementById('nav'); if(!n) return;
  n.innerHTML='<a href="#/">الرئيسية</a>'+(getSession()?'<a href="#/dashboard">لوحة المعلم</a><a href="#/" onclick="doOut()">خروج'+(ME?' ('+esc(ME.display_name)+')':'')+'</a>':'<a href="#/login">دخول</a><a href="#/signup">حساب جديد</a>');
}
function doOut(){signOut();ME=null;renderNav();route()}
function embed(url){
  const m=url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if(m) return '<div style="position:relative;padding-top:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'" style="position:absolute;inset:0;width:100%;height:100%;border:0" allowfullscreen></iframe></div>';
  if(/^https:\/\//.test(url)) return '<video controls style="width:100%" src="'+esc(url)+'"></video>';
  return '<p class="muted">رابط الفيديو غير صالح</p>';
}
async function route(){
  const h=location.hash.replace(/^#\/?/,'').split('/');
  try{
    if(h[0]==='login') return renderAuth('login');
    if(h[0]==='signup') return renderAuth('signup');
    if(h[0]==='t'&&h[1]) return await renderTeacher(h[1]);
    if(h[0]==='lesson'&&h[1]&&h[2]) return await renderLesson(h[1],h[2]);
    if(h[0]==='dashboard') return await renderDashboard();
    return await renderHome();
  }catch(e){app.innerHTML=msg('حصل خطأ: '+e.message)}
}
async function renderHome(){
  app.innerHTML='<div class="boot">جاري التحميل...</div>';
  const ts=await api('/rest/v1/teachers?published=eq.true&select=id,name,subject,stage,monthly_price,bio&order=created_at');
  app.innerHTML='<h3 class="section-title">المعلمين</h3>'+(ts.length?'<div class="grid">'+ts.map(t=>'<a class="card" href="#/t/'+t.id+'" style="display:block;color:inherit;text-decoration:none"><h3>'+esc(t.name)+'</h3><p class="muted">'+esc(t.subject)+' - '+esc(t.stage)+'</p><p>'+esc(t.bio).slice(0,120)+'</p><b>'+esc(t.monthly_price)+' ج.م / شهر</b></a>').join('')+'</div>':'<p class="muted">لسه مفيش معلمين منشورين. تعالى قريب.</p>');
}
function renderAuth(mode){
  const su=mode==='signup';
  app.innerHTML='<h3 class="section-title">'+(su?'حساب جديد':'دخول')+'</h3><div class="card" style="max-width:420px">'+(su?'<div class="field"><label>الاسم</label><input id="a-n"></div>':'')+'<div class="field"><label>الإيميل</label><input id="a-e" type="email" dir="ltr"></div><div class="field"><label>الباسورد (6 حروف على الأقل)</label><input id="a-p" type="password" dir="ltr"></div><div id="a-m"></div><button class="btn" id="a-b">'+(su?'سجل':'ادخل')+'</button><p class="muted" style="margin-top:12px">'+(su?'عندك حساب؟ <a href="#/login">ادخل</a>':'مفيش حساب؟ <a href="#/signup">سجل</a>')+'</p><p class="muted">نسيت الباسورد؟ مفيش استرجاع بالإيميل. سجل بحساب جديد وكلم معلمك يفعل اشتراكك تاني. المعلم مش بيشوف الباسورد أبدا.</p></div>';
  document.getElementById('a-b').onclick=async()=>{
    const e=document.getElementById('a-e').value.trim(),p=document.getElementById('a-p').value,n=su?document.getElementById('a-n').value.trim():'';
    const m=document.getElementById('a-m');
    if(!e||p.length<6||(su&&!n)){m.innerHTML=msg('املأ كل البيانات والباسورد 6 حروف أو أكتر');return}
    try{su?await signUp(e,p,n):await signIn(e,p);await loadMe();location.hash='#/'}catch(x){m.innerHTML=msg(x.message)}
  };
}
async function renderTeacher(id){
  app.innerHTML='<div class="boot">جاري التحميل...</div>';
  const [t]=await api('/rest/v1/teachers?id=eq.'+encodeURIComponent(id)+'&select=*');
  if(!t){app.innerHTML=msg('المعلم مش موجود');return}
  const ls=await api('/rest/v1/lessons?teacher_id=eq.'+t.id+'&select=*&order=position,created_at');
  let enr=null; if(getSession()&&ME){const r=await api('/rest/v1/enrollments?teacher_id=eq.'+t.id+'&student_id=eq.'+getSession().user.id+'&select=*');enr=r[0]||null}
  const active=enr&&enr.status==='active';
  app.innerHTML='<h3 class="section-title">'+esc(t.name)+'</h3><p class="muted">'+esc(t.subject)+' - '+esc(t.stage)+'</p><p>'+esc(t.bio)+'</p><p><b>الاشتراك: '+esc(t.monthly_price)+' ج.م / شهر</b></p>'
  +(active?msg('اشتراكك مفعل',true):enr&&enr.status==='pending'?msg('طلبك مستني تفعيل المعلم',true):enr&&enr.status==='rejected'?msg('طلبك اترفض. كلم المعلم.'):(getSession()?'<button class="btn green" onclick="openSub(\''+t.id+'\')">اشترك</button>':'<a class="btn" href="#/login">ادخل الأول عشان تشترك</a>'))
  +'<h3 class="section-title">الدروس</h3>'+(ls.length?'<table>'+ls.map(l=>'<tr><td>'+esc(l.title)+'</td><td>'+esc(l.duration)+'</td><td>'+(l.free||active?'<a class="btn sm" href="#/lesson/'+t.id+'/'+l.id+'">شاهد</a>':'مقفول')+'</td></tr>').join('')+'</table>':'<p class="muted">لسه مفيش دروس.</p>');
  window._t=t;
}
function openSub(tid){
  const t=window._t; const bg=document.createElement('div'); bg.className='modal-bg';
  bg.innerHTML='<div class="modal"><h3>الاشتراك عند '+esc(t.name)+'</h3><div class="pay-box">حول '+esc(t.monthly_price)+' ج.م على فودافون كاش: <b>'+esc(t.vodafone)+'</b><br>أو إنستاباي: <b>'+esc(t.instapay)+'</b><br>وبعدين اكتب رقم التحويل.</div><div class="field"><label>اسم الطالب</label><input id="s-n"></div><div class="field"><label>رقم الموبايل</label><input id="s-p" dir="ltr"></div><div class="field"><label>رقم عملية التحويل</label><input id="s-r" dir="ltr"></div><div id="s-m"></div><button class="btn green" id="s-b">ابعت الطلب</button> <button class="btn gray" onclick="this.closest(\'.modal-bg\').remove()">إلغاء</button></div>';
  document.body.appendChild(bg);
  document.getElementById('s-b').onclick=async()=>{
    const n=s('s-n'),p=s('s-p'),r=s('s-r'); if(!n||!p||!r){document.getElementById('s-m').innerHTML=msg('املأ كل البيانات');return}
    try{await api('/rest/v1/enrollments',{method:'POST',body:{teacher_id:t.id,student_id:getSession().user.id,status:'pending',student_name:n,student_phone:p,payment_ref:r}});bg.remove();renderTeacher(t.id)}catch(e){document.getElementById('s-m').innerHTML=msg(e.message)}
  };
}
function s(id){return document.getElementById(id).value.trim()}
async function renderLesson(tid,lid){
  app.innerHTML='<div class="boot">جاري التحميل...</div>';
  const [l]=await api('/rest/v1/lessons?id=eq.'+encodeURIComponent(lid)+'&select=*');
  const v=await api('/rest/v1/lesson_videos?lesson_id=eq.'+encodeURIComponent(lid)+'&select=video_url');
  if(!l){app.innerHTML=msg('الدرس مش موجود');return}
  let done=false; if(getSession()){const p=await api('/rest/v1/study_progress?lesson_id=eq.'+l.id+'&user_id=eq.'+getSession().user.id+'&select=completed');done=!!(p[0]&&p[0].completed)}
  app.innerHTML='<a href="#/t/'+tid+'">&larr; رجوع</a><h3 class="section-title">'+esc(l.title)+'</h3>'+(v[0]?embed(v[0].video_url):msg('الدرس ده مقفول. اشترك مع المعلم وانتظر التفعيل.'))
  +(v[0]&&getSession()?'<p><button class="btn green" id="l-d">'+(done?'تم (اضغط للإلغاء)':'علّم إني خلصت الدرس')+'</button></p>':'');
  const b=document.getElementById('l-d'); if(b) b.onclick=async()=>{
    await api('/rest/v1/study_progress?on_conflict=user_id,lesson_id',{method:'POST',body:{user_id:getSession().user.id,lesson_id:l.id,completed:!done,updated_at:new Date().toISOString()},headers:{Prefer:'resolution=merge-duplicates'}});renderLesson(tid,lid)};
}
async function renderDashboard(){
  if(!getSession()){location.hash='#/login';return}
  if(!ME) await loadMe();
  if(!ME){app.innerHTML=msg('مفيش بروفايل. سجل خروج وادخل تاني.');return}
  if(ME.role!=='teacher'){
    app.innerHTML='<h3 class="section-title">لوحة المعلم</h3><div class="card" style="max-width:480px">'+(ME.teacher_requested?msg('طلبك كمعلم وصل. مستني موافقة الإدارة.',true):'<p>الحساب ده حساب طالب. لو انت معلم اطلب تفعيل حساب معلم وهتتراجع قبل الموافقة.</p><button class="btn" onclick="reqTeacher()">اطلب حساب معلم</button>')+'</div>';return}
  const uid=getSession().user.id;
  const [t]=await api('/rest/v1/teachers?owner_id=eq.'+uid+'&select=*');
  if(!t){
    app.innerHTML='<h3 class="section-title">صفحتك كمعلم</h3><div class="card" style="max-width:520px">'+tform({})+'<div id="d-m"></div><button class="btn" id="d-b">أنشئ صفحتي</button></div>';
    document.getElementById('d-b').onclick=async()=>{try{await api('/rest/v1/teachers',{method:'POST',body:Object.assign(tbody(),{owner_id:uid,published:false})});renderDashboard()}catch(e){document.getElementById('d-m').innerHTML=msg(e.message)}};return}
  const ls=await api('/rest/v1/lessons?teacher_id=eq.'+t.id+'&select=*&order=position,created_at');
  const en=await api('/rest/v1/enrollments?teacher_id=eq.'+t.id+'&select=*&order=created_at.desc');
  const pend=en.filter(e=>e.status==='pending'),act=en.filter(e=>e.status==='active');
  app.innerHTML='<h3 class="section-title">لوحة '+esc(t.name)+'</h3>'+(t.published?msg('صفحتك منشورة',true):msg('صفحتك لسه مش منشورة. الإدارة بتراجعها وتنشرها.',true))
  +'<div class="stats"><div class="stat"><div class="num">'+act.length+'</div><div class="lbl">مشترك مفعل</div></div><div class="stat"><div class="num">'+pend.length+'</div><div class="lbl">طلبات مستنية</div></div></div>'
  +'<h3 class="section-title">طلبات الاشتراك</h3>'+(pend.length?'<table><tr><th>الطالب</th><th>الموبايل</th><th>رقم التحويل</th><th></th></tr>'+pend.map(e=>'<tr><td>'+esc(e.student_name)+'</td><td>'+esc(e.student_phone)+'</td><td>'+esc(e.payment_ref)+'</td><td><button class="btn green sm" onclick="decide(\''+e.id+'\',\'active\')">تفعيل</button> <button class="btn red sm" onclick="decide(\''+e.id+'\',\'rejected\')">رفض</button></td></tr>').join('')+'</table>':'<p class="muted">مفيش.</p>')
  +'<h3 class="section-title">المشتركين</h3>'+(act.length?'<table>'+act.map(e=>'<tr><td>'+esc(e.student_name)+'</td><td>'+esc(e.student_phone)+'</td></tr>').join('')+'</table>':'<p class="muted">مفيش.</p>')
  +'<h3 class="section-title">الدروس ('+ls.length+')</h3>'+(ls.length?'<table>'+ls.map(l=>'<tr><td>'+esc(l.title)+'</td><td>'+(l.free?'مجاني':'مدفوع')+'</td></tr>').join('')+'</table>':'')
  +'<div class="card" style="max-width:520px"><h4>أضف درس</h4><div class="field"><label>العنوان</label><input id="n-t"></div><div class="field"><label>رابط يوتيوب (غير مدرج) أو mp4</label><input id="n-v" dir="ltr"></div><div class="field"><label>المدة</label><input id="n-d"></div><label><input type="checkbox" id="n-f"> درس مجاني</label><div id="n-m"></div><br><button class="btn" id="n-b">أضف</button></div>'
  +'<h3 class="section-title">بياناتي</h3><div class="card" style="max-width:520px">'+tform(t)+'<div id="d-m"></div><button class="btn gray" id="d-s">حفظ</button></div>';
  document.getElementById('n-b').onclick=async()=>{
    const ti=s('n-t'),v=s('n-v'); if(!ti||!/^https:\/\//.test(v)){document.getElementById('n-m').innerHTML=msg('اكتب عنوان ورابط يبدأ بـ https');return}
    try{const r=await api('/rest/v1/lessons',{method:'POST',body:{teacher_id:t.id,title:ti,duration:s('n-d'),free:document.getElementById('n-f').checked,position:ls.length},headers:{Prefer:'return=representation'}});
      await api('/rest/v1/lesson_videos',{method:'POST',body:{lesson_id:r[0].id,video_url:v}});renderDashboard()}catch(e){document.getElementById('n-m').innerHTML=msg(e.message)}};
  document.getElementById('d-s').onclick=async()=>{try{await api('/rest/v1/teachers?id=eq.'+t.id,{method:'PATCH',body:tbody()});document.getElementById('d-m').innerHTML=msg('اتحفظ',true)}catch(e){document.getElementById('d-m').innerHTML=msg(e.message)}};
}
function tform(t){const f=(i,l,v,d)=>'<div class="field"><label>'+l+'</label><input id="'+i+'" value="'+esc(v||'')+'"'+(d?' dir="ltr"':'')+'></div>';return f('f-n','الاسم',t.name)+f('f-s','المادة',t.subject)+f('f-st','المرحلة',t.stage)+f('f-p','سعر الاشتراك الشهري',t.monthly_price,1)+f('f-v','فودافون كاش',t.vodafone,1)+f('f-i','إنستاباي',t.instapay,1)+'<div class="field"><label>نبذة</label><input id="f-b" value="'+esc(t.bio||'')+'"></div>'}
function tbody(){return{name:s('f-n'),subject:s('f-s'),stage:s('f-st'),monthly_price:Number(s('f-p'))||0,vodafone:s('f-v'),instapay:s('f-i'),bio:s('f-b')}}
async function decide(id,st){await api('/rest/v1/enrollments?id=eq.'+id,{method:'PATCH',body:{status:st}});renderDashboard()}
async function reqTeacher(){await api('/rest/v1/profiles?id=eq.'+getSession().user.id,{method:'PATCH',body:{teacher_requested:true}});await loadMe();renderDashboard()}
window.addEventListener('hashchange',route);
loadMe().then(route);
