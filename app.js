const app=document.getElementById('app');
const SITE='https://ah812199511111-a11y.github.io/qimmaty-demo/';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const note=(t,ok)=>'<div class="notice" style="'+(ok?'':'border-color:#f87171')+'">'+esc(t)+'</div>';
const boot=()=>app.innerHTML='<div class="boot">جاري التحميل...</div>';
let ME=null, MYT=null, ENR=null;

function phoneDigits(p){
  let d=String(p||'').replace(/[^0-9]/g,'');
  if(d.startsWith('0020')) d=d.slice(4);
  else if(d.startsWith('20')&&d.length===12) d=d.slice(2);
  if(d.length===10&&d.startsWith('1')) d='0'+d;
  return d;
}
function emailFor(p){return phoneDigits(p)+'@users.qimmaty.app'}
const s=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
const chk=id=>{const e=document.getElementById(id);return !!(e&&e.checked)};

const ERRORS={
  phone_taken:'الرقم ده معمول بيه حساب قبل كده. استخدم رقم تاني (أو رقم ولي الأمر).',
  phone:'رقم الموبايل مش صح. اكتبه 11 رقم يبدأ بـ 01.',
  name:'اكتب الاسم.',
  only_owner:'مش من صلاحيتك.',
  only_teacher:'الحساب ده مش حساب معلم.',
  no_teacher_page:'اعمل صفحتك الأول.',
  not_yours:'الطالب ده مش تابع لك.',
  forbidden:'مش مسموح.',
  auth:'حصلت مشكلة في إنشاء الحساب. جرب تاني.',
  profile:'حصلت مشكلة في إنشاء الحساب. جرب تاني.',
  enroll:'حصلت مشكلة في إنشاء الحساب. جرب تاني.',
  teacher:'حصلت مشكلة في إنشاء الحساب. جرب تاني.',
  reset:'مقدرتش أغيّر كلمة السر. جرب تاني.',
  no_session:'لازم تدخل تاني.',
  no_profile:'الحساب ده مش متفعّل. كلم الإدارة.',
  user_id:'مشكلة في الطلب. جرب تاني.'
};
async function callFn(body){
  const ss=getSession();
  const r=await fetch(SB_URL+'/functions/v1/qimmaty-admin',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json',Authorization:'Bearer '+((ss&&ss.access_token)||'')},body:JSON.stringify(body)});
  const t=await r.text(); let j=null; try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok||!j||j.error) throw new Error(ERRORS[(j&&j.error)||'']||'مشكلة في الاتصال. جرب تاني.');
  return j;
}

async function loadMe(){
  ME=null;MYT=null;ENR=null;
  if(!getSession()) return;
  try{ ME=await myProfile() }catch(e){ ME=null }
  if(!ME) return;
  try{
    if(ME.role==='teacher'){ const t=await api('/rest/v1/teachers?profile_id=eq.'+ME.id+'&select=*'); MYT=t[0]||null }
    if(ME.role==='student'){ const e=await api('/rest/v1/enrollments?select=*'); ENR=e[0]||null }
  }catch(e){}
}
function renderNav(){
  const n=document.getElementById('nav'); if(!n) return;
  let h='';
  if(!ME) h='<a href="#/">دخول</a>';
  else if(ME.role==='owner') h='<a href="#/owner">المدرسين</a><a href="#/pass">كلمة السر</a><a href="#/" onclick="doOut();return false">خروج</a>';
  else if(ME.role==='teacher') h='<a href="#/dashboard">لوحتي</a>'+(MYT?'<a href="#/t/'+MYT.id+'">صفحتي</a>':'')+'<a href="#/pass">كلمة السر</a><a href="#/" onclick="doOut();return false">خروج</a>';
  else h='<a href="#/me">دروسي</a><a href="#/pass">كلمة السر</a><a href="#/" onclick="doOut();return false">خروج</a>';
  n.innerHTML=h;
}
function doOut(){signOut();ME=null;MYT=null;ENR=null;renderNav();location.hash='#/';route()}

function embed(url){
  const m=String(url||'').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if(m) return '<div class="player-wrap" style="position:relative;padding-top:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'" style="position:absolute;inset:0;width:100%;height:100%;border:0" allowfullscreen></iframe></div>';
  if(/^https:\/\//.test(url)) return '<video controls style="width:100%" src="'+esc(url)+'"></video>';
  return '<p class="muted">رابط الفيديو غير صالح</p>';
}

async function route(){
  document.querySelectorAll('.modal-bg').forEach(e=>e.remove());
  const h=location.hash.replace(/^#\/?/,'').split('/');
  renderNav();
  try{
    if(h[0]==='t'&&h[1]) return await renderTeacherPage(h[1]);
    if(h[0]==='lesson'&&h[1]&&h[2]) return await renderLesson(h[1],h[2]);
    if(h[0]==='pass') return renderPassword();
    if(h[0]==='owner') return await renderOwner();
    if(h[0]==='dashboard') return await renderDashboard();
    if(h[0]==='me') return await renderStudent();
    if(!ME) return renderLogin();
    if(ME.role==='owner'){location.hash='#/owner';return}
    if(ME.role==='teacher'){location.hash='#/dashboard';return}
    location.hash='#/me';
  }catch(e){ app.innerHTML=note('حصل خطأ: '+e.message) }
}

/* ---------- login ---------- */
function renderLogin(){
  app.innerHTML='<h3 class="section-title">قِمّتي</h3>'
  +'<div class="card" style="max-width:420px">'
  +'<p class="muted" style="margin-bottom:14px">منصة المعلمين والطلاب. الدخول برقم الموبايل وكلمة السر اللي وصلك من معلمك.</p>'
  +'<div class="field"><label>رقم الموبايل</label><input id="l-p" inputmode="numeric" dir="ltr" placeholder="01xxxxxxxxx"></div>'
  +'<div class="field"><label>كلمة السر</label><input id="l-w" type="password" dir="ltr"></div>'
  +'<div id="l-m"></div>'
  +'<button class="btn" id="l-b">دخول</button>'
  +'<p class="muted" style="margin-top:14px">مفيش حساب؟ الحسابات بتتعمل من المعلم أو الإدارة. لو انت ولي أمر، افتح لينك صفحة المعلم واطلب الانضمام.</p>'
  +'</div>';
  const go=async()=>{
    const p=phoneDigits(s('l-p')), w=document.getElementById('l-w').value;
    const m=document.getElementById('l-m');
    if(p.length!==11||w.length<6){m.innerHTML=note('اكتب رقم الموبايل صح وكلمة السر');return}
    try{
      m.innerHTML='<p class="muted">جاري الدخول...</p>';
      await signIn(emailFor(p),w);
      await loadMe();
      if(!ME){ m.innerHTML=note('الحساب ده مش متفعّل. كلم الإدارة.'); signOut(); return }
      location.hash='#/'; route();
    }catch(e){ m.innerHTML=note('الرقم أو كلمة السر غلط') }
  };
  document.getElementById('l-b').onclick=go;
  document.getElementById('l-w').addEventListener('keydown',e=>{if(e.key==='Enter')go()});
}

/* ---------- public teacher page ---------- */
async function renderTeacherPage(id){
  boot();
  const t=(await api('/rest/v1/teachers?id=eq.'+encodeURIComponent(id)+'&select=id,name,subject,stage,bio,monthly_price,published'))[0];
  if(!t){app.innerHTML=note('الصفحة مش موجودة أو اتشالت');return}
  const ls=await api('/rest/v1/lessons?teacher_id=eq.'+t.id+'&select=id,title,duration,free&order=position,created_at');
  const mine=ME&&ENR&&ENR.teacher_id===t.id;
  const isTeacher=ME&&MYT&&MYT.id===t.id;
  let cta='';
  if(isTeacher){ cta='<a class="btn" href="#/dashboard">دي صفحتك - عدّل من هنا</a>' }
  else if(mine){
    const st=ENR.status;
    cta=st==='active'?note('اشتراكك مفعل',true):st==='pending'?note('طلبك مستني تفعيل المعلم',true):note('اشتراكك متوقف. كلم المعلم.');
    cta+='<p><a class="btn green" href="#/me">الدروس بتاعتك</a></p>';
  } else if(ME){ cta='<p class="muted">الحساب ده مش تابع للمعلم ده.</p>' }
  else { cta='<button class="btn green" id="j-b">اطلب الانضمام</button><div id="j-f"></div>' }

  app.innerHTML='<h3 class="section-title">'+esc(t.name)+'</h3>'
  +'<p class="muted">'+esc(t.subject)+' - '+esc(t.stage)+'</p>'
  +(t.bio?'<p>'+esc(t.bio)+'</p>':'')
  +'<p><b>الاشتراك: '+esc(t.monthly_price)+' ج.م / شهر</b></p>'
  +'<div style="margin:18px 0">'+cta+'</div>'
  +'<h3 class="section-title">الدروس</h3>'
  +(ls.length?'<div class="grid">'+ls.map(l=>'<div class="card"><h3>'+esc(l.title)+'</h3><p class="muted">'+esc(l.duration||'')+'</p><p>'+(l.free?'<span class="tag">درس مجاني</span>':'<span class="tag">للمشتركين</span>')+'</p></div>').join('')+'</div>':'<p class="muted">لسه مفيش دروس منشورة.</p>');

  const jb=document.getElementById('j-b');
  if(jb) jb.onclick=()=>{
    document.getElementById('j-f').innerHTML='<div class="card" style="margin-top:14px"><div class="field"><label>اسم الطالب</label><input id="j-n"></div><div class="field"><label>رقم موبايل ولي الأمر</label><input id="j-p" inputmode="numeric" dir="ltr"></div><div class="field"><label>ملاحظة (اختياري)</label><input id="j-note"></div><div id="j-m"></div><button class="btn green" id="j-s">ابعت الطلب</button></div>';
    document.getElementById('j-s').onclick=async()=>{
      const n=s('j-n'), p=phoneDigits(s('j-p')), nt=s('j-note'), m=document.getElementById('j-m');
      if(n.length<2||p.length!==11){m.innerHTML=note('اكتب الاسم ورقم الموبايل صح');return}
      try{
        await api('/rest/v1/join_requests',{method:'POST',body:{teacher_id:t.id,name:n,phone:p,note:nt}});
        document.getElementById('j-f').innerHTML=note('طلبك وصل. المعلم هيكلمك ويبعتلك بيانات الدخول.',true);
      }catch(e){ m.innerHTML=note('مقدرتش أبعت الطلب. جرب تاني.') }
    };
  };
}

/* ---------- lesson ---------- */
async function renderLesson(tid,lid){
  boot();
  if(!ME){ location.hash='#/login'; return }
  const l=(await api('/rest/v1/lessons?id=eq.'+encodeURIComponent(lid)+'&select=*'))[0];
  if(!l){app.innerHTML=note('الدرس مش موجود');return}
  let v=[];
  try{ v=await api('/rest/v1/lesson_videos?lesson_id=eq.'+encodeURIComponent(lid)+'&select=video_url') }catch(e){}
  let done=false;
  try{ const p=await api('/rest/v1/study_progress?lesson_id=eq.'+l.id+'&select=completed'); done=!!(p[0]&&p[0].completed) }catch(e){}
  app.innerHTML='<p><a href="#/me">&larr; رجوع</a></p><h3 class="section-title">'+esc(l.title)+'</h3>'
  +(l.description?'<p class="muted">'+esc(l.description)+'</p>':'')
  +(v[0]?embed(v[0].video_url):note('الدرس ده للمشتركين. كلم معلمك لتفعيل اشتراكك.'))
  +(v[0]?'<p style="margin-top:16px"><button class="btn green" id="l-d">'+(done?'تم (اضغط للإلغاء)':'علّم إني خلصت الدرس')+'</button></p>':'');
  const b=document.getElementById('l-d');
  if(b) b.onclick=async()=>{
    await api('/rest/v1/study_progress?on_conflict=user_id,lesson_id',{method:'POST',body:{user_id:ME.id,lesson_id:l.id,completed:!done,updated_at:new Date().toISOString()},headers:{Prefer:'resolution=merge-duplicates'}});
    renderLesson(tid,lid);
  };
}

/* ---------- student ---------- */
async function renderStudent(){
  if(!ME){location.hash='#/';return}
  boot();
  if(!ENR){
    app.innerHTML='<h3 class="section-title">دروسي</h3>'+note('حسابك مش مربوط بمعلم. كلم الإدارة.');
    return;
  }
  const t=(await api('/rest/v1/teachers?id=eq.'+ENR.teacher_id+'&select=*'))[0]||{};
  const ls=await api('/rest/v1/lessons?teacher_id=eq.'+ENR.teacher_id+'&select=id,title,duration,free&order=position,created_at');
  const st=ENR.status;
  const banner=st==='active'?note('اشتراكك مفعل. كل الدروس متاحة.',true)
    :st==='pending'?note('طلبك مستني تفعيل المعلم. الدروس المجانية متاحة لك دلوقتي.',true)
    :st==='stopped'?note('اشتراكك متوقف. كلم المعلم لتفعيله.')
    :note('اشتراكك اتشال. كلم المعلم.');
  app.innerHTML='<h3 class="section-title">أهلاً '+esc(ME.full_name||'')+'</h3>'+banner
  +'<div class="card" style="max-width:520px"><h3>'+esc(t.name||'')+'</h3><p class="muted">'+esc(t.subject||'')+' - '+esc(t.stage||'')+'</p><p>'+esc(t.monthly_price||'')+' ج.م / شهر</p><p><a href="#/t/'+ENR.teacher_id+'">صفحة المعلم</a></p></div>'
  +'<h3 class="section-title">الدروس ('+ls.length+')</h3>'
  +(ls.length?ls.map(l=>{
      const can=l.free||st==='active';
      return '<div class="card" style="max-width:520px"><div class="row" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><b>'+esc(l.title)+'</b><div class="muted">'+esc(l.duration||'')+(l.free?' · مجاني':'')+'</div></div>'
      +(can?'<a class="btn sm" href="#/lesson/'+ENR.teacher_id+'/'+l.id+'">شاهد</a>':'<a class="btn gray sm" href="#/lesson/'+ENR.teacher_id+'/'+l.id+'">مقفول</a>')+'</div></div>';
    }).join(''):'<p class="muted">لسه مفيش دروس.</p>');
}

/* ---------- teacher dashboard ---------- */
async function renderDashboard(){
  if(!ME){location.hash='#/';return}
  if(ME.role!=='teacher'){ app.innerHTML=note('الصفحة دي للمعلمين.'); return }
  if(!MYT){ app.innerHTML=note('مفيش صفحة معلم للحساب ده. كلم الإدارة.'); return }
  boot();
  const [ls,en,jr]=await Promise.all([
    api('/rest/v1/lessons?teacher_id=eq.'+MYT.id+'&select=*&order=position,created_at'),
    api('/rest/v1/enrollments?teacher_id=eq.'+MYT.id+'&select=*&order=created_at.desc'),
    api('/rest/v1/join_requests?teacher_id=eq.'+MYT.id+'&status=eq.new&select=*&order=created_at.desc')
  ]);
  window.__JR=jr;
  const act=en.filter(e=>e.status==='active'), pend=en.filter(e=>e.status==='pending'), other=en.filter(e=>e.status==='stopped'||e.status==='removed');
  const stBadge=s=>s==='active'?'<span class="tag">مفعل</span>':s==='pending'?'<span class="tag">مستني تفعيل</span>':s==='stopped'?'<span class="tag">موقوف</span>':'<span class="tag">اتشال</span>';

  app.innerHTML='<h3 class="section-title">لوحة '+esc(MYT.name)+'</h3>'
  +(MYT.published?note('صفحتك منشورة. اللينك: '+SITE+'#/t/'+MYT.id,true):note('صفحتك لسه مش منشورة. اضغط "انشر صفحتي" تحت.'))
  +'<div class="stats"><div class="stat"><div class="num">'+act.length+'</div><div class="lbl">مشترك مفعل</div></div>'
  +'<div class="stat"><div class="num">'+pend.length+'</div><div class="lbl">مستني تفعيل</div></div>'
  +'<div class="stat"><div class="num">'+ls.length+'</div><div class="lbl">دروس</div></div>'
  +'<div class="stat"><div class="num">'+jr.length+'</div><div class="lbl">طلبات انضمام</div></div></div>'

  +'<h3 class="section-title">طلبات الانضمام ('+jr.length+')</h3>'
  +(jr.length?jr.map(r=>'<div class="card" style="max-width:620px"><b>'+esc(r.name)+'</b><div class="muted" dir="ltr">'+esc(r.phone)+'</div>'+(r.note?'<div class="muted">'+esc(r.note)+'</div>':'')
    +'<div class="tools-bar" style="margin-top:10px"><button class="btn green sm" onclick="jrAdd(\''+r.id+'\')">أضفه كطالب</button>'
    +'<button class="btn gray sm" onclick="jrIgnore(\''+r.id+'\')">تجاهل</button></div></div>').join(''):'<p class="muted">مفيش طلبات جديدة.</p>')

  +'<h3 class="section-title">أضف طالب</h3>'
  +'<div class="card" style="max-width:620px"><div class="field"><label>اسم الطالب</label><input id="a-n"></div><div class="field"><label>رقم موبايل ولي الأمر</label><input id="a-p" inputmode="numeric" dir="ltr" placeholder="01xxxxxxxxx"></div><div id="a-m"></div><button class="btn" id="a-b">اعمل حساب</button></div>'

  +'<h3 class="section-title">طلابي ('+en.length+')</h3>'
  +(en.length?en.map(e=>'<div class="card" style="max-width:620px"><div class="row" style="display:flex;justify-content:space-between;gap:10px;align-items:center"><div><b>'+esc(e.student_name)+'</b> '+stBadge(e.status)+'<div class="muted" dir="ltr">'+esc(e.student_phone||'')+'</div></div></div>'
    +'<div class="tools-bar" style="margin-top:10px">'
    +(e.status!=='active'?'<button class="btn green sm" onclick="enStatus(\''+e.id+'\',\'active\')">تفعيل</button>':'')
    +(e.status==='active'?'<button class="btn gray sm" onclick="enStatus(\''+e.id+'\',\'stopped\')">إيقاف</button>':'')
    +'<button class="btn gray sm" onclick="enReset(\''+e.student_id+'\')">كلمة سر جديدة</button>'
    +(e.status!=='removed'?'<button class="btn red sm" onclick="enStatus(\''+e.id+'\',\'removed\')">حذف</button>':'')
    +'</div></div>').join(''):'<p class="muted">لسه مفيش طلاب.</p>')

  +'<h3 class="section-title">الدروس ('+ls.length+')</h3>'
  +(ls.length?ls.map(l=>'<div class="card" style="max-width:620px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><div><b>'+esc(l.title)+'</b><div class="muted">'+esc(l.duration||'')+(l.free?' · مجاني':' · للمشتركين')+'</div></div><button class="btn red sm" onclick="lessonDel(\''+l.id+'\')">حذف</button></div></div>').join(''):'<p class="muted">لسه مفيش دروس.</p>')

  +'<div class="card" style="max-width:620px"><h4>أضف درس</h4>'
  +'<div class="field"><label>عنوان الدرس</label><input id="n-t"></div>'
  +'<div class="field"><label>رابط يوتيوب (غير مدرج) أو mp4</label><input id="n-v" dir="ltr" placeholder="https://youtu.be/..."></div>'
  +'<div class="field"><label>المدة</label><input id="n-d" placeholder="15 دقيقة"></div>'
  +'<label style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><input type="checkbox" id="n-f"> درس مجاني (يتشاف قبل التفعيل)</label>'
  +'<div id="n-m"></div><button class="btn" id="n-b">أضف الدرس</button></div>'

  +'<h3 class="section-title">صفحتي</h3>'
  +'<div class="card" style="max-width:620px">'
  +'<div class="field"><label>الاسم</label><input id="f-n" value="'+esc(MYT.name)+'"></div>'
  +'<div class="field"><label>المادة</label><input id="f-s" value="'+esc(MYT.subject||'')+'"></div>'
  +'<div class="field"><label>المرحلة</label><input id="f-st" value="'+esc(MYT.stage||'')+'"></div>'
  +'<div class="field"><label>سعر الاشتراك الشهري</label><input id="f-p" dir="ltr" inputmode="numeric" value="'+esc(MYT.monthly_price)+'"></div>'
  +'<div class="field"><label>فودافون كاش</label><input id="f-v" dir="ltr" value="'+esc(MYT.vodafone||'')+'"></div>'
  +'<div class="field"><label>إنستاباي</label><input id="f-i" dir="ltr" value="'+esc(MYT.instapay||'')+'"></div>'
  +'<div class="field"><label>نبذة</label><textarea id="f-b" rows="3">'+esc(MYT.bio||'')+'</textarea></div>'
  +'<div id="f-m"></div><button class="btn gray" id="f-sv">حفظ</button> '
  +(MYT.published?'<button class="btn gray" onclick="pub(false)">إلغاء النشر</button>':'<button class="btn green" onclick="pub(true)">انشر صفحتي</button>')
  +'</div>';

  document.getElementById('a-b').onclick=async()=>{
    const m=document.getElementById('a-m');
    try{ m.innerHTML='<p class="muted">جاري الإنشاء...</p>';
      const r=await callFn({action:'create_student',name:s('a-n'),phone:s('a-p')});
      showCreds(r,'الطالب');
      renderDashboard();
    }catch(e){ m.innerHTML=note(e.message) }
  };
  document.getElementById('n-b').onclick=async()=>{
    const m=document.getElementById('n-m'), ti=s('n-t'), v=s('n-v');
    if(ti.length<2||!/^https:\/\//.test(v)){m.innerHTML=note('اكتب عنوان ورابط يبدأ بـ https');return}
    try{
      const r=await api('/rest/v1/lessons',{method:'POST',body:{teacher_id:MYT.id,title:ti,duration:s('n-d'),free:chk('n-f'),position:ls.length},headers:{Prefer:'return=representation'}});
      await api('/rest/v1/lesson_videos',{method:'POST',body:{lesson_id:r[0].id,video_url:v}});
      renderDashboard();
    }catch(e){ m.innerHTML=note('مقدرتش أضيف الدرس: '+e.message) }
  };
  document.getElementById('f-sv').onclick=async()=>{
    const m=document.getElementById('f-m');
    try{
      await api('/rest/v1/teachers?id=eq.'+MYT.id,{method:'PATCH',body:{name:s('f-n'),subject:s('f-s'),stage:s('f-st'),monthly_price:Number(s('f-p'))||0,vodafone:s('f-v'),instapay:s('f-i'),bio:s('f-b')}});
      await loadMe(); m.innerHTML=note('اتحفظ',true); renderNav();
    }catch(e){ m.innerHTML=note('مقدرتش أحفظ: '+e.message) }
  };
}
async function enStatus(id,st){ await api('/rest/v1/enrollments?id=eq.'+id,{method:'PATCH',body:{status:st,activated_at:st==='active'?new Date().toISOString():null}}); renderDashboard() }
async function lessonDel(id){ if(!confirm('تحذف الدرس؟')) return; await api('/rest/v1/lessons?id=eq.'+id,{method:'DELETE'}); renderDashboard() }
async function pub(v){ await api('/rest/v1/teachers?id=eq.'+MYT.id,{method:'PATCH',body:{published:v}}); await loadMe(); renderDashboard() }
async function enReset(uid){
  if(!confirm('تعمل كلمة سر جديدة للطالب؟')) return;
  try{ const r=await callFn({action:'reset_password',user_id:uid}); showCreds({login:'',password:r.password},'الحساب',true) }
  catch(e){ alert(e.message) }
}
async function jrAdd(reqId){
  const r0=(window.__JR||[]).find(x=>x.id===reqId);
  if(!r0) return;
  try{
    const r=await callFn({action:'create_student',name:r0.name,phone:r0.phone});
    await api('/rest/v1/join_requests?id=eq.'+reqId,{method:'PATCH',body:{status:'handled'}}).catch(()=>{});
    showCreds(r,'الطالب');
    renderDashboard();
  }catch(e){ alert(e.message) }
}
async function jrIgnore(id){ await api('/rest/v1/join_requests?id=eq.'+id,{method:'PATCH',body:{status:'ignored'}}); renderDashboard() }

/* ---------- owner ---------- */
async function renderOwner(){
  if(!ME){location.hash='#/';return}
  if(ME.role!=='owner'){ app.innerHTML=note('الصفحة دي للإدارة.'); return }
  boot();
  const [ts,en]=await Promise.all([
    api('/rest/v1/teachers?select=*&order=created_at'),
    api('/rest/v1/enrollments?select=teacher_id,status')
  ]);
  const count=(tid,st)=>en.filter(e=>e.teacher_id===tid&&e.status===st).length;
  app.innerHTML='<h3 class="section-title">المدرسين</h3>'
  +'<div class="stats"><div class="stat"><div class="num">'+ts.length+'</div><div class="lbl">معلم</div></div>'
  +'<div class="stat"><div class="num">'+en.filter(e=>e.status==='active').length+'</div><div class="lbl">طالب مفعل</div></div>'
  +'<div class="stat"><div class="num">'+ts.filter(t=>t.published).length+'</div><div class="lbl">صفحة منشورة</div></div></div>'

  +'<h3 class="section-title">أضف معلم</h3>'
  +'<div class="card" style="max-width:620px">'
  +'<div class="field"><label>اسم المعلم</label><input id="o-n" placeholder="أ/ ..."></div>'
  +'<div class="field"><label>رقم موبايل المعلم</label><input id="o-p" inputmode="numeric" dir="ltr" placeholder="01xxxxxxxxx"></div>'
  +'<div class="field"><label>المادة</label><input id="o-s"></div>'
  +'<div class="field"><label>المرحلة</label><input id="o-st"></div>'
  +'<div class="field"><label>سعر الاشتراك الشهري</label><input id="o-pr" inputmode="numeric" dir="ltr" placeholder="60"></div>'
  +'<div class="field"><label>فودافون كاش</label><input id="o-v" dir="ltr"></div>'
  +'<div class="field"><label>إنستاباي</label><input id="o-i" dir="ltr"></div>'
  +'<div id="o-m"></div><button class="btn" id="o-b">اعمل حساب المعلم</button></div>'

  +'<h3 class="section-title">قائمة المدرسين ('+ts.length+')</h3>'
  +(ts.length?ts.map(t=>'<div class="card" style="max-width:620px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><div><b>'+esc(t.name)+'</b> '+(t.published?'<span class="tag">منشور</span>':'<span class="tag">مش منشور</span>')
    +'<div class="muted">'+esc(t.subject||'')+' · '+count(t.id,'active')+' طالب مفعل · '+count(t.id,'pending')+' مستني</div></div></div>'
    +'<div class="tools-bar" style="margin-top:10px"><a class="btn sm" href="#/t/'+t.id+'">صفحته</a>'
    +'<button class="btn gray sm" onclick="ownReset(\''+t.profile_id+'\')">كلمة سر جديدة</button>'
    +'</div></div>').join(''):'<p class="muted">لسه مفيش مدرسين.</p>');

  document.getElementById('o-b').onclick=async()=>{
    const m=document.getElementById('o-m');
    try{ m.innerHTML='<p class="muted">جاري الإنشاء...</p>';
      const r=await callFn({action:'create_teacher',name:s('o-n'),phone:s('o-p'),subject:s('o-s'),stage:s('o-st'),price:s('o-pr'),vodafone:s('o-v'),instapay:s('o-i')});
      showCreds(r,'المعلم'); renderOwner();
    }catch(e){ m.innerHTML=note(e.message) }
  };
}
async function ownReset(uid){
  if(!confirm('تعمل كلمة سر جديدة للمعلم؟')) return;
  try{ const r=await callFn({action:'reset_password',user_id:uid}); showCreds({login:'',password:r.password},'الحساب',true) }
  catch(e){ alert(e.message) }
}

/* ---------- credentials modal ---------- */
function showCreds(r,who,isReset){
  const login=r.login||'';
  const txt=(isReset?'كلمة السر الجديدة':'حسابك على قِمّتي جاهز')
    +'\nاللينك: '+SITE
    +'\nرقم الدخول: '+(login||'زي ما هو')
    +'\nكلمة السر: '+r.password
    +'\nغيّر كلمة السر من "كلمة السر" بعد أول دخول.';
  const bg=document.createElement('div'); bg.className='modal-bg';
  bg.innerHTML='<div class="modal"><h3>'+(isReset?'كلمة سر جديدة':'تم إنشاء الحساب')+'</h3>'
  +'<p class="muted">'+esc(who)+'</p>'
  +'<div class="pay-box" style="white-space:pre-wrap" dir="ltr">'+esc(txt)+'</div>'
  +'<div class="tools-bar" style="margin-top:14px"><button class="btn green" id="c-cp">انسخ الرسالة</button><button class="btn gray" onclick="this.closest(\'.modal-bg\').remove()">قفل</button></div>'
  +'<p class="muted" style="margin-top:10px">كلمة السر دي مش هتظهر تاني. ابعتها له على واتساب.</p></div>';
  document.body.appendChild(bg);
  document.getElementById('c-cp').onclick=async()=>{
    try{ await navigator.clipboard.writeText(txt); document.getElementById('c-cp').textContent='اتنسخت' }catch(e){ document.getElementById('c-cp').textContent='اختار النص وانسخه' }
  };
}

/* ---------- password ---------- */
function renderPassword(){
  if(!ME){location.hash='#/';return}
  app.innerHTML='<h3 class="section-title">كلمة السر</h3><div class="card" style="max-width:420px">'
  +'<p class="muted" style="margin-bottom:12px">لو لسه بتستخدم كلمة السر اللي جتلك، غيّرها هنا لحاجة انت فاكرها.</p>'
  +'<div class="field"><label>كلمة السر الجديدة (6 حروف على الأقل)</label><input id="p-1" type="password" dir="ltr"></div>'
  +'<div class="field"><label>اكتبها تاني</label><input id="p-2" type="password" dir="ltr"></div>'
  +'<div id="p-m"></div><button class="btn" id="p-b">غيّر</button></div>';
  document.getElementById('p-b').onclick=async()=>{
    const a=document.getElementById('p-1').value, b=document.getElementById('p-2').value, m=document.getElementById('p-m');
    if(a.length<6){m.innerHTML=note('كلمة السر 6 حروف أو أكتر');return}
    if(a!==b){m.innerHTML=note('الكلمتين مش زي بعض');return}
    try{ await setPassword(a); m.innerHTML=note('اتغيرت. استخدمها من المرة الجاية.',true) }
    catch(e){ m.innerHTML=note('مقدرتش أغيّرها. جرب تاني.') }
  };
}

window.addEventListener('hashchange',route);
loadMe().then(route);
