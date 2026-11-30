/* f6.js: role entry tiles on home + student area (simulated, localStorage) */
const IC = {
  student: '<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M24 9 4 19l20 10 20-10z"/><path d="M12 24v9c0 3 6 6 12 6s12-3 12-6v-9"/><path d="M44 19v12"/></svg>',
  parent: '<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="14" r="6"/><circle cx="35" cy="21" r="4.5"/><path d="M5 40v-5c0-6 5-10 11-10s11 4 11 10v5"/><path d="M30 40v-3c0-4 2-7 5-7s7 3 7 7v3"/></svg>',
  teacher: '<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="38" height="25" rx="3"/><path d="M15 15h18M15 22h11"/><path d="M24 32v8M15 41h18"/></svg>'
};
function entryTiles() {
  return `<section class="entry" aria-label="الدخول">
    <h2 class="entry-title">ادخل على حسابك</h2>
    <div class="entry-row">
      <a class="entry-tile t-student" href="#/student">${IC.student}<b>دخول المتعلم</b><small>مذاكرتك ومعلميك</small></a>
      <a class="entry-tile t-parent" href="#/parent">${IC.parent}<b>دخول ولي الأمر</b><small>تابع أولادك</small></a>
      <a class="entry-tile t-teacher" href="#/dashboard">${IC.teacher}<b>دخول المعلم</b><small>لوحة طلابك</small></a>
    </div></section>`;
}
const _rh6 = renderHome;
renderHome = function (stage) {
  _rh6(stage);
  const h = app.querySelector('.hero'); if (h && !app.querySelector('.entry')) h.insertAdjacentHTML('beforebegin', entryTiles());
};
PAGES.student = function () {
  const p = getStudentSession();
  if (!p) {
    app.innerHTML = `<div class="card" style="max-width:460px;margin:30px auto"><h2>دخول المتعلم ${simBadge('تجريبي')}</h2>
      <p class="muted">اكتب رقم موبايلك. رقم تجريبي: <b>01055500011</b></p>
      <div class="field"><label>رقم موبايلك</label><input id="sp" inputmode="numeric" placeholder="01055500011"></div>
      <button class="btn" onclick="studentLogin()">دخول</button></div>`; return;
  }
  const subs = getSubs().filter(s => s.phone === p); const xp = J('ostadi_xp_' + p, 0); const lv = levelOf(xp);
  const bd = badgesFor(p);
  app.innerHTML = `
    <h2>أهلاً بيك ${simBadge('تجريبي')}</h2>
    <p class="muted">${esc(p)} - ${lv.name} - ${xp} نقطة <a href="#/" class="lnk" onclick="localStorage.removeItem('ostadi_student_phone')">خروج</a></p>
    <h3 class="section-title">معلميك</h3>
    ${subs.length ? subs.map(s => { const t = teacherById(s.teacherId); if (!t) return ''; const on = s.status === 'active';
      return `<div class="card child"><h3>${esc(t.name)} <small class="muted">${esc(t.subject)}</small></h3>
        <div class="muted">${on ? 'اشتراكك مفعل' : 'طلبك تحت المراجعة'}</div>
        <div class="row" style="margin-top:10px"><a class="btn sm" href="#/teacher/${t.id}">الدروس</a>
        ${on ? `<a class="btn sm ghost" href="#/exam/${t.id}">الامتحان</a><a class="btn sm ghost" href="#/plan/${t.id}">خطة المذاكرة</a><a class="btn sm ghost" href="#/leaderboard/${t.id}">المتصدرين</a>` : ''}</div></div>`; }).join('')
      : '<div class="card empty">لسه ما اشتركتش مع معلم. اختار معلمك من الرئيسية.<br><a class="btn sm" href="#/" style="margin-top:10px">شوف المعلمين</a></div>'}
    <h3 class="section-title">شاراتك</h3>
    <div class="row">${bd.map(b => `<span class="badge" style="opacity:${b.ok ? 1 : .4}">${b.i} ${esc(b.n)}</span>`).join('')}</div>`;
};
function studentLogin() {
  const v = document.getElementById('sp').value.trim();
  if (v.length < 10) { toast('اكتب رقم موبايل صحيح'); return; }
  setStudentSession(v); PAGES.student();
}
