const app = document.getElementById('app');
const COMMISSION = SEED.commissionPct;

function applyBrand() {
  const b = getBrand();
  document.title = b + ' - منصة المعلمين';
  const el = document.getElementById('brand');
  if (el) el.innerHTML = '<img src="brand/icon-64.png" alt="" class="logo-img"><b>' + esc(b) + '</b>';
  document.querySelectorAll('.brand-foot').forEach(e => e.textContent = b);
}

document.addEventListener('contextmenu', e => {
  if (e.target.closest('.player-wrap')) e.preventDefault();
});

function esc(s) { return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function initials(name) { return name.replace(/^أ\/\s*/, '').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join(''); }
function teacherById(id) { return getTeachers().find(t => t.id === id); }
function stars(r) { return '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r)); }
function mySub(teacherId) {
  const phone = getStudentSession();
  if (!phone) return null;
  return getSubs().find(s => s.teacherId === teacherId && s.phone === phone) || null;
}
function canWatch(t, lesson) {
  if (lesson.free) return true;
  const s = mySub(t.id);
  return s && s.status === 'active';
}
function planKey(tid) { return 'ostadi_plan_' + (getStudentSession() || 'anon') + '_' + tid; }

function route() {
  applyBrand();
  const h = location.hash || '#/';
  const [_, page, arg] = h.split('/');
  if (page === 'teacher') return renderTeacher(arg);
  if (page === 'lesson') return renderLesson(arg);
  if (page === 'exam') return renderExam(arg);
  if (page === 'dashboard') return renderDashboard();
  if (page === 'how') return renderHow();
  renderHome();
}

function renderHome(stage) {
  applyBrand();
  stage = stage || 'الكل';
  const teachers = getTeachers().filter(t => stage === 'الكل' || t.stage === stage);
  app.innerHTML = `
    <section class="hero">
      <h1>كل معلم له <em>منصته الخاصة</em></h1>
      <p>${esc(getBrand())} منصة تجمع معلمي المرحلة الابتدائية والإعدادية والثانوية في كل المواد. الطالب يشترك في معلمه مباشرة، والمعلم يتابع طلابه ويحصل أرباحه.</p>
      <div class="badges">
        <span class="badge">فيديوهات محمية بعلامة مائية</span>
        <span class="badge">امتحانات وتصحيح فوري</span>
        <span class="badge">حصص لايف بمقاعد</span>
        <span class="badge">نقاط وشارات وخطة مذاكرة</span>
        <span class="badge">تقرير دوري لولي الأمر</span>
      </div>
    </section>
    <div class="chips">
      ${['الكل','ابتدائي','إعدادي','ثانوي'].map(s => `<button class="chip ${s===stage?'active':''}" onclick="renderHome('${s}')">${s}</button>`).join('')}
    </div>
    <div class="grid">
      ${teachers.map(t => `
        <div class="card">
          <div class="avatar" style="background:${t.color}">${esc(initials(t.name))}</div>
          <h3>${esc(t.name)}</h3>
          <div class="sub">${esc(t.subject)} <span class="tag">${esc(t.stage)}</span></div>
          <div class="stars">${stars(t.rating)} ${t.rating} <small>(${t.ratings} تقييم)</small></div>
          <div class="muted" style="margin-top:8px">${esc(t.bio)}</div>
          <div class="price-row">
            <span class="price">${t.price} ج.م <small>/ شهر</small></span>
            <a class="btn sm" href="#/teacher/${t.id}">صفحة المعلم</a>
          </div>
        </div>`).join('')}
    </div>`;
}

function renderTeacher(id) {
  applyBrand();
  const t = teacherById(id);
  if (!t) return renderHome();
  const sub = mySub(t.id);
  const active = sub && sub.status === 'active';
  const subBtn = !getStudentSession()
    ? `<button class="btn" onclick="openStudentLogin('${t.id}')">اشترك الآن</button>`
    : active
      ? `<span class="pill active">اشتراكك مفعل</span>`
      : sub && sub.status === 'pending'
        ? `<span class="pill pending">طلبك تحت المراجعة</span>`
        : `<button class="btn" onclick="openSubscribe('${t.id}')">اشترك الآن - ${t.price} ج.م/شهر</button>`;
  const plan = JSON.parse(localStorage.getItem(planKey(t.id)) || '[]');
  app.innerHTML = `
    <a class="back" href="#/">← كل المعلمين</a>
    <div class="teacher-head">
      <div class="avatar" style="background:${t.color}">${esc(initials(t.name))}</div>
      <div class="grow">
        <h2>${esc(t.name)}</h2>
        <div class="sub">${esc(t.subject)} <span class="tag">${esc(t.stage)}</span> <span class="tag">${t.students} طالب</span></div>
        <div class="stars">${stars(t.rating)} ${t.rating} <small>(${t.ratings} تقييم)</small></div>
        <div class="muted">${esc(t.bio)}</div>
      </div>
      <div>${subBtn}</div>
    </div>
    ${active ? `
    <div class="gam">
      <div class="g"><div class="v">${getXP()}</div><div class="l">نقطة XP</div></div>
      <div class="g"><div class="v">${J('ostadi_streak_'+(getStudentSession()||'anon'),5)}</div><div class="l">أيام متابعة</div></div>
      <div class="g"><div class="v">${levelOf(getXP()).name}</div><div class="l">مستواك</div></div>
      <div class="g"><div class="v"><button class="btn ghost sm" onclick="parentReport('${t.id}')">تقرير ولي الأمر</button></div><div class="l">آخر تقرير من 14 يوم</div></div>
    </div>` : ''}
    <h3 class="section-title">الدروس</h3>
    ${t.lessons.map((l, i) => `
      <div class="lesson">
        <div class="num">${i + 1}</div>
        <div class="grow">
          <div>${esc(l.title)} ${l.free ? '<span class="tag">مجاني للتجربة</span>' : ''}</div>
          <div class="meta">${esc(l.duration)}</div>
        </div>
        ${canWatch(t, l)
          ? `<a class="btn sm" href="#/lesson/${t.id}:${l.id}">شاهد</a>`
          : `<span class="lock">🔒</span>`}
      </div>`).join('')}
    ${t.exam ? `
      <h3 class="section-title">الامتحانات وبنك الأسئلة</h3>
      <div class="lesson">
        <div class="num">✓</div>
        <div class="grow">
          <div>${esc(t.exam.title)}</div>
          <div class="meta">${t.exam.questions.length} أسئلة - درجة النجاح ${t.exam.pass}% - أخطاءك بتتسجل في بنك الأخطاء</div>
        </div>
        ${active ? `<a class="btn sm green" href="#/exam/${t.id}">ابدأ الامتحان</a>` : `<span class="lock">🔒</span>`}
      </div>` : ''}
    ${t.live ? `
      <h3 class="section-title">الحصة اللايف الجاية</h3>
      <div class="lesson">
        <div class="num">لايف</div>
        <div class="grow">
          <div>${esc(t.live.title)}</div>
          <div class="meta">${esc(t.live.day)} - المقاعد المتبقية: ${t.live.seats - t.live.taken} من ${t.live.seats}</div>
        </div>
        ${active ? `<button class="btn sm" onclick="alert('اتحجز مقعدك في الحصة اللايف. هيوصلك تذكير قبلها.')">احجز مقعدك</button>` : `<span class="lock">🔒</span>`}
      </div>` : ''}
    ${active && t.plan ? `
      <h3 class="section-title">خطة مذاكرتك هذا الأسبوع</h3>
      ${t.plan.map((p, i) => `
        <div class="plan-item ${plan.includes(i) ? 'done' : ''}" onclick="togglePlan('${t.id}', ${i})">
          <div class="box">${plan.includes(i) ? '✓' : ''}</div>
          <div>${esc(p)}</div>
        </div>`).join('')}` : ''}
    ${t.books && t.books.length ? `
      <h3 class="section-title">الكتب والملازم</h3>
      ${t.books.map(b => `
        <div class="lesson">
          <div class="num">كتاب</div>
          <div class="grow"><div>${esc(b.title)}</div><div class="meta">${b.price} ج.م</div></div>
          <button class="btn sm ghost" onclick="alert('اطلبها من معلمك أو ادفع بنفس طريقة الاشتراك واكتب اسم الكتاب في سبب التحويل.')">اطلب</button>
        </div>`).join('')}` : ''}
  `;
}

function togglePlan(tid, i) {
  const k = planKey(tid);
  let plan = JSON.parse(localStorage.getItem(k) || '[]');
  plan = plan.includes(i) ? plan.filter(x => x !== i) : [...plan, i];
  localStorage.setItem(k, JSON.stringify(plan));
  renderTeacher(tid);
}

function parentReport(tid) {
  const t = teacherById(tid);
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `
    <div class="modal">
      <h3>تقرير الطالب - ${esc(t.name)}</h3>
      <table>
        <tr><th>البند</th><th>القيمة</th></tr>
        <tr><td>نسبة مشاهدة الدروس</td><td>80%</td></tr>
        <tr><td>آخر امتحان</td><td>85% (ناجح)</td></tr>
        <tr><td>أيام المتابعة</td><td>5 أيام متتالية</td></tr>
        <tr><td>توصية المعلم</td><td>مراجعة درس التناسب مرة أخرى</td></tr>
      </table>
      <p class="muted">التقرير بيتبعت تلقائيا لولي الأمر كل 14 يوم على واتساب.</p>
      <button class="btn gray" onclick="this.closest('.modal-bg').remove()">قفل</button>
    </div>`;
  document.body.appendChild(bg);
}

function renderLesson(arg) {
  applyBrand();
  const [tid, lid] = (arg || '').split(':');
  const t = teacherById(tid);
  const l = t && t.lessons.find(x => x.id === lid);
  if (!l || !canWatch(t, l)) { location.hash = '#/teacher/' + tid; return; }
  const phone = getStudentSession() || 'زائر';
  app.innerHTML = `
    <a class="back" href="#/teacher/${tid}">← ${esc(t.name)}</a>
    <h3 class="section-title">${esc(l.title)}</h3>
    <div class="player-wrap">
      <video controls controlsList="nodownload" disablepictureinpicture src="${esc(l.video)}"></video>
      <div class="watermark">${esc(getBrand())} - ${esc(phone)}</div>
    </div>
    <div class="notice">الفيديو ده محمي: ممنوع التحميل، ورقمك ظاهر عليه. المشاركة أو التسريب بتوقف اشتراكك.</div>
  `;
}

function renderExam(tid) {
  applyBrand();
  const t = teacherById(tid);
  if (!t || !t.exam) return renderHome();
  const sub = mySub(tid);
  if (!sub || sub.status !== 'active') { location.hash = '#/teacher/' + tid; return; }
  const ex = t.exam;
  window._answers = {};
  app.innerHTML = `
    <a class="back" href="#/teacher/${tid}">← ${esc(t.name)}</a>
    <h3 class="section-title">${esc(ex.title)}</h3>
    <div id="quiz">
      ${ex.questions.map((q, qi) => `
        <div class="quiz-q">
          <b>${qi + 1}. ${esc(q.q)}</b>
          ${q.options.map((o, oi) => `<button class="opt" data-q="${qi}" data-o="${oi}" onclick="pick(${qi},${oi})">${esc(o)}</button>`).join('')}
        </div>`).join('')}
      <button class="btn" onclick="gradeExam('${tid}')">سلم الامتحان</button>
    </div>
    <div id="result"></div>
  `;
}

function pick(qi, oi) {
  window._answers[qi] = oi;
  document.querySelectorAll(`.opt[data-q="${qi}"]`).forEach(b => b.classList.remove('picked'));
  document.querySelector(`.opt[data-q="${qi}"][data-o="${oi}"]`).classList.add('picked');
}

function gradeExam(tid) {
  const t = teacherById(tid);
  const ex = t.exam;
  let correct = 0;
  ex.questions.forEach((q, qi) => {
    const picked = window._answers[qi];
    document.querySelectorAll(`.opt[data-q="${qi}"]`).forEach(b => {
      const oi = +b.dataset.o;
      if (oi === q.correct) b.classList.add('correct');
      else if (oi === picked) b.classList.add('wrong');
    });
    if (picked === q.correct) correct++;
  });
  const pct = Math.round(correct / ex.questions.length * 100);
  const passed = pct >= ex.pass;
  document.getElementById('result').innerHTML = `
    <div class="result-box">
      <div class="big" style="color:${passed ? '#34d399' : '#f87171'}">${pct}%</div>
      <p>${correct} من ${ex.questions.length} إجابة صحيحة</p>
      <p><b>${passed ? 'ناجح، أحسنت! +50 XP' : 'لم تصل لدرجة النجاح، أسئلتك الغلط اتسجلت في بنك الأخطاء للمراجعة'}</b></p>
      <p class="muted">النتيجة هتظهر في تقرير ولي أمرك الدوري.</p>
    </div>`;
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

function openStudentLogin(tid) {
  const phone = prompt('اكتب رقم موبايلك (اللي هتشترك بيه):');
  if (phone && phone.trim().length >= 10) {
    setStudentSession(phone.trim());
    renderTeacher(tid);
  }
}

function openSubscribe(tid) {
  const t = teacherById(tid);
  const phone = getStudentSession();
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `
    <div class="modal">
      <h3>الاشتراك في منصة ${esc(t.name)}</h3>
      <div class="pay-box">
        <b>طريقة الدفع:</b><br>
        حول ${t.price} ج.م على فودافون كاش: <b>${esc(t.vodafone)}</b><br>
        أو إنستاباي: <b>${esc(t.instapay)}</b><br>
        وبعدين اكتب رقم التحويل تحت.
      </div>
      <div class="field"><label>اسم الطالب</label><input id="sub-name" placeholder="اسمك الثلاثي"></div>
      <div class="field"><label>رقم الموبايل</label><input id="sub-phone" value="${esc(phone || '')}"></div>
      <div class="field"><label>رقم عملية التحويل</label><input id="sub-ref" placeholder="مثال: TXN-12345"></div>
      <button class="btn green" onclick="submitSub('${tid}')">ابعت طلب الاشتراك</button>
      <button class="btn gray" style="margin-right:8px" onclick="this.closest('.modal-bg').remove()">إلغاء</button>
      <p class="muted" style="margin-top:12px">المعلم يراجع التحويل ويفعل اشتراكك خلال ساعات.</p>
    </div>`;
  document.body.appendChild(bg);
}

function submitSub(tid) {
  const name = document.getElementById('sub-name').value.trim();
  const phone = document.getElementById('sub-phone').value.trim();
  const ref = document.getElementById('sub-ref').value.trim();
  if (!name || !phone || !ref) { alert('املأ كل البيانات'); return; }
  const subs = getSubs();
  subs.push({ id: 's' + Date.now(), teacherId: tid, studentName: name, phone, ref, status: 'pending', date: new Date().toISOString().slice(0, 10) });
  saveSubs(subs);
  setStudentSession(phone);
  document.querySelector('.modal-bg').remove();
  renderTeacher(tid);
}

function renderDashboard() {
  applyBrand();
  const tid = getTeacherSession();
  if (!tid) {
    app.innerHTML = `
      <h3 class="section-title">دخول المعلم</h3>
      <div class="card" style="max-width:420px">
        <div class="field"><label>اختار حسابك (نسخة تجريبية)</label>
          <select id="t-login">${getTeachers().map(t => `<option value="${t.id}">${esc(t.name)} - ${esc(t.subject)}</option>`).join('')}</select>
        </div>
        <button class="btn" onclick="setTeacherSession(document.getElementById('t-login').value); renderDashboard()">دخول</button>
        <p class="muted" style="margin-top:10px">في النسخة النهائية الدخول هيبقى برقم الموبايل وكود.</p>
      </div>`;
    return;
  }
  const t = teacherById(tid);
  const subs = getSubs().filter(s => s.teacherId === tid);
  const active = subs.filter(s => s.status === 'active');
  const pending = subs.filter(s => s.status === 'pending');
  const gross = active.reduce((a, s) => a + (s.total || t.price), 0);
  const fee = Math.round(gross * COMMISSION / 100);
  app.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <h3 class="section-title" style="margin:26px 0 0">لوحة ${esc(t.name)}</h3>
      <button class="btn gray sm" onclick="setTeacherSession(null); renderDashboard()">خروج</button>
    </div>
    <div class="stats">
      <div class="stat"><div class="num">${active.length}</div><div class="lbl">طالب مشترك</div></div>
      <div class="stat"><div class="num">${gross} ج.م</div><div class="lbl">إجمالي اشتراكات الشهر</div></div>
      <div class="stat"><div class="num">${fee} ج.م</div><div class="lbl">عمولة المنصة (${COMMISSION}%)</div></div>
      <div class="stat"><div class="num" style="color:#34d399">${gross - fee} ج.م</div><div class="lbl">صافي أرباحك</div></div>
    </div>
    <h3 class="section-title">طلبات اشتراك مستنية (${pending.length})</h3>
    ${pending.length ? `<table>
      <tr><th>الطالب</th><th>الموبايل</th><th>رقم التحويل</th><th>التاريخ</th><th></th></tr>
      ${pending.map(s => `<tr>
        <td>${esc(s.studentName)}</td><td>${esc(s.phone)}</td><td>${esc(s.ref)}</td><td>${esc(s.date)}</td>
        <td>
          <button class="btn green sm" onclick="decideSub('${s.id}','active')">تفعيل</button>
          <button class="btn red sm" onclick="decideSub('${s.id}','rejected')">رفض</button>
        </td>
      </tr>`).join('')}
    </table>` : '<p class="muted">مفيش طلبات مستنية.</p>'}
    <h3 class="section-title">الطلاب المشتركين</h3>
    ${active.length ? `<table>
      <tr><th>الطالب</th><th>الموبايل</th><th>الحالة</th></tr>
      ${active.map(s => `<tr><td>${esc(s.studentName)}</td><td>${esc(s.phone)}</td><td><span class="pill active">مفعل</span></td></tr>`).join('')}
    </table>` : '<p class="muted">لسه مفيش مشتركين مفعلين.</p>'}
    <h3 class="section-title">أضف درس جديد</h3>
    <div class="card" style="max-width:520px">
      <div class="field"><label>عنوان الدرس</label><input id="new-lesson-title" placeholder="مثال: الدرس 4: المعادلات"></div>
      <div class="field"><label>رابط الفيديو</label><input id="new-lesson-video" placeholder="رابط mp4"></div>
      <div class="field"><label>المدة</label><input id="new-lesson-dur" placeholder="مثال: 20 دقيقة"></div>
      <button class="btn" onclick="addLesson('${tid}')">أضف الدرس</button>
    </div>
    <div class="notice">دروسك الحالية: ${t.lessons.length} درس. قريبا في اللوحة: تسجيل حضور السنتر بكارت QR، وإضافة مساعدين وسكرتارية، ورسائل واتساب تلقائية لأولياء الأمور.</div>
  `;
}

function decideSub(sid, status) {
  const subs = getSubs();
  const s = subs.find(x => x.id === sid);
  if (s) { s.status = status; saveSubs(subs); }
  renderDashboard();
}

function addLesson(tid) {
  const title = document.getElementById('new-lesson-title').value.trim();
  const video = document.getElementById('new-lesson-video').value.trim() || 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
  const dur = document.getElementById('new-lesson-dur').value.trim() || '—';
  if (!title) { alert('اكتب عنوان الدرس'); return; }
  const teachers = getTeachers();
  const t = teachers.find(x => x.id === tid);
  t.lessons.push({ id: 'l' + Date.now(), title, video, duration: dur, free: false });
  saveTeachers(teachers);
  renderDashboard();
}

function renderHow() {
  applyBrand();
  app.innerHTML = `
    <h3 class="section-title" style="margin-top:30px">إزاي منصة ${esc(getBrand())} بتشتغل؟</h3>
    <div class="steps">
      <div class="step"><div class="n">1</div><b>المعلم يعمل صفحته</b><p class="muted">يرفع دروسه وامتحاناته وملازمه ويحدد سعره بنفسه.</p></div>
      <div class="step"><div class="n">2</div><b>الطالب يشترك عن طريق معلمه</b><p class="muted">يدفع بفودافون كاش أو إنستاباي، والمعلم يفعل الاشتراك بعد مراجعة التحويل.</p></div>
      <div class="step"><div class="n">3</div><b>المشترك يذاكر ويتمتحن ويتشجع</b><p class="muted">فيديوهات محمية، امتحانات بتصحيح فوري، نقاط XP وشارات، وخطة مذاكرة أسبوعية، وتقرير لولي الأمر كل 14 يوم.</p></div>
      <div class="step"><div class="n">4</div><b>المعلم يحصل أرباحه</b><p class="muted">المنصة تأخذ عمولة ${COMMISSION}% فقط من الاشتراكات، ومفيش اشتراك شهري مقدم على المعلم.</p></div>
    </div>
    <div class="notice">الفرق عن المنصات التقليدية: المعلم مش بيدفع حاجة قبل ما يكسب، والطالب بيتابع معلمه هو مش محتوى مجهول.</div>
  `;
}


