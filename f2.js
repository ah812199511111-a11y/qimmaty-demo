/* f2.js: features 7 (smart study plan), 8 (points, badges, leaderboard), 14 (parent account). All localStorage, simulated. */
(function seedF2() {
  if (localStorage.getItem('ostadi_f2_seed') === 'v1') return;
  S('ostadi_parents', { '01099900001': { name: 'أم يوسف', children: [{ name: 'يوسف أحمد', phone: '01055500011' }, { name: 'ليلى أحمد', phone: '01055500044' }] } });
  S('ostadi_xp_01055500044', 130);
  S('ostadi_stats_01055500044_t1', { 'الكسور': { c: 2, t: 6 }, 'الأعداد النسبية': { c: 4, t: 5 } });
  localStorage.setItem('ostadi_f2_seed', 'v1');
})();

const FAKE_BOARD = [
  { n: 'ملك طارق', xp: 780 }, { n: 'آدم محمود', xp: 640 }, { n: 'جنى هشام', xp: 510 },
  { n: 'عمر سيد', xp: 395 }, { n: 'سلمى ياسر', xp: 310 }, { n: 'مصطفى علي', xp: 205 }, { n: 'نور حسن', xp: 90 }
];
TOOLS.push({ label: 'خطتي الذكية', href: t => '#/plan/' + t.id });
TOOLS.push({ label: 'النقاط والمتصدرين', href: t => '#/leaderboard/' + t.id });

/* XP on first watch of each lesson */
window.addEventListener('hashchange', () => {
  const m = (location.hash || '').match(/^#\/lesson\/([^:]+):(.+)$/);
  if (!m || !getStudentSession()) return;
  const k = 'ostadi_watched_' + ph(); const w = J(k, []); const id = m[1] + ':' + m[2];
  if (!w.includes(id)) { w.push(id); S(k, w); addXP(10); setTimeout(() => toast('+10 XP على مشاهدة الدرس'), 400); }
});
function watched(tid) { return J('ostadi_watched_' + ph(), []).filter(x => x.startsWith(tid + ':')).map(x => x.split(':')[1]); }

/* ---------- 7: smart plan ---------- */
function planStore(tid) { return 'ostadi_wplan_' + ph() + '_' + tid; }
const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
function genPlan(tid) {
  const t = teacherById(tid); const weak = topicBars(tid).filter(r => r.p < 75).slice(0, 3);
  const seen = watched(tid); const tasks = [];
  t.lessons.filter(l => !seen.includes(l.id)).slice(0, 3).forEach(l => tasks.push({ text: 'شاهد ' + l.title, href: '#/lesson/' + tid + ':' + l.id, why: 'درس لسه ما شفتوش' }));
  weak.forEach(w => tasks.push({ text: 'تدرّب على «' + w.k + '» (10 أسئلة)', href: '#/bank/' + tid + ':' + encodeURIComponent(w.k), why: 'نسبة نجاحك ' + w.p + '%، من أضعف مواضيعك' }));
  if (J(mistakesKey(tid), []).length) tasks.push({ text: 'راجع بنك أخطائك', href: '#/bank/' + tid, why: 'عندك أسئلة غلط محتاجة مراجعة' });
  if (t.exam) tasks.push({ text: 'حل ' + t.exam.title, href: '#/exam/' + tid, why: 'قياس مستواك آخر الأسبوع' });
  const days = [0, 1, 2, 3, 4, 5, 6].filter(d => d !== 4); // no tasks on Wednesday: rest day
  tasks.forEach((x, i) => { x.id = i; x.day = DAYS[days[i % days.length]]; x.done = false; });
  const p = { date: new Date().toISOString().slice(0, 10), tasks, remind: J(planStore(tid), {}).remind || { on: false, time: '17:00' } };
  S(planStore(tid), p); return p;
}
PAGES.plan = function (tid) {
  const t = teacherById(tid); const sub = mySub(tid);
  if (!t || !sub || sub.status !== 'active') { app.innerHTML = '<a class="back" href="#/">←</a><div class="card"><p>الخطة الذكية متاحة للمشتركين.</p></div>'; return; }
  const p = J(planStore(tid), null) || genPlan(tid);
  const done = p.tasks.filter(x => x.done).length; const pct = p.tasks.length ? Math.round(done / p.tasks.length * 100) : 0;
  app.innerHTML = `
    <a class="back" href="#/teacher/${tid}">← ${esc(t.name)}</a>
    <h2>خطتك الذكية للأسبوع ${simBadge('تجريبي')}</h2>
    <p class="muted">الخطة بتتبني من نقاط ضعفك في بنك الأسئلة والدروس اللي لسه ما شفتهاش.</p>
    <div class="card"><div class="bar-row"><span class="bl">إنجاز الأسبوع</span><div class="bar"><i style="width:${pct}%;background:#B6F23A"></i></div><b>${pct}%</b></div>
      <p class="muted">${done} من ${p.tasks.length} مهام. كل مهمة بتخلصها = +5 XP.</p>
      <button class="btn sm ghost" onclick="regenPlan('${tid}')">أعد بناء الخطة</button></div>
    <div class="card"><h3>تذكير يومي ${simBadge()}</h3>
      <div class="row"><label><input type="checkbox" ${p.remind.on ? 'checked' : ''} onchange="setRemind('${tid}',this.checked,null)"> فعّل التذكير</label>
      <input type="time" value="${p.remind.time}" onchange="setRemind('${tid}',null,this.value)" style="max-width:130px">
      <button class="btn sm ghost" onclick="previewRemind('${tid}')">جرّب التذكير</button></div>
      <p class="muted">محاكاة: التذكير بيظهر هنا داخل التطبيق بس. الإشعارات الحقيقية على الموبايل محتاجة سيرفر وموافقتك.</p></div>
    ${DAYS.map(d => { const ts = p.tasks.filter(x => x.day === d); return `<div class="card"><h3>${d}</h3>${ts.length ? ts.map(x => `
      <div class="plan-item ${x.done ? 'done' : ''}"><div class="box" onclick="togglePlanTask('${tid}',${x.id})">${x.done ? '✓' : ''}</div>
      <div class="grow"><div>${esc(x.text)}</div><small class="muted">${esc(x.why)}</small></div><a class="btn sm ghost" href="${x.href}">ابدأ</a></div>`).join('') : '<p class="muted">يوم راحة</p>'}</div>`; }).join('')}`;
};
function regenPlan(tid) { genPlan(tid); PAGES.plan(tid); toast('اتبنت خطة جديدة'); }
function togglePlanTask(tid, id) {
  const p = J(planStore(tid), null); const x = p.tasks.find(y => y.id === id);
  x.done = !x.done; if (x.done && !x.xp) { x.xp = 1; addXP(5); toast('+5 XP'); } S(planStore(tid), p); PAGES.plan(tid);
}
function setRemind(tid, on, time) { const p = J(planStore(tid), null); if (on !== null) p.remind.on = on; if (time) p.remind.time = time; S(planStore(tid), p); toast(p.remind.on ? 'اتفعّل التذكير الساعة ' + p.remind.time + ' (محاكاة)' : 'اتقفل التذكير'); }
function previewRemind(tid) {
  const p = J(planStore(tid), null); const nx = p.tasks.find(x => !x.done);
  toast('تذكير (محاكاة): ' + (nx ? nx.text : 'خلصت كل مهام الأسبوع!'));
}

/* ---------- 8: points, badges, leaderboard ---------- */
function badgesFor(phone) {
  const xp = J('ostadi_xp_' + phone, 0); const subs = getSubs().filter(s => s.phone === phone && s.status === 'active');
  const stats = J('ostadi_stats_' + phone + '_t1', {}); const ans = Object.values(stats).reduce((a, b) => a + b.t, 0);
  const plan = J('ostadi_wplan_' + phone + '_t1', null);
  return [
    { i: '★', n: 'أول اشتراك', d: 'اشترك مع معلم', ok: subs.length > 0 },
    { i: '⚡', n: '100 XP', d: 'اجمع 100 نقطة', ok: xp >= 100 },
    { i: '▲', n: 'سلسلة 5 أيام', d: 'ذاكر 5 أيام ورا بعض', ok: J('ostadi_streak_' + phone, 5) >= 5 },
    { i: '◆', n: 'حلال المسائل', d: 'جاوب 20 سؤال', ok: ans >= 20 },
    { i: '●', n: '500 XP', d: 'اجمع 500 نقطة', ok: xp >= 500 },
    { i: '✔', n: 'ملتزم بالخطة', d: 'خلّص كل مهام الأسبوع', ok: !!plan && plan.tasks.length > 0 && plan.tasks.every(x => x.done) }
  ];
}
PAGES.leaderboard = function (tid) {
  const phone = ph(); const xp = getXP(); const lv = levelOf(xp);
  const next = LEVELS.find(l => l.min > xp); const prev = lv.min;
  const pctL = next ? Math.round((xp - prev) / (next.min - prev) * 100) : 100;
  const me = { n: 'أنت', xp, me: true };
  const board = FAKE_BOARD.concat([me]).sort((a, b) => b.xp - a.xp);
  const bd = badgesFor(phone);
  app.innerHTML = `
    <a class="back" href="#/teacher/${tid}">← رجوع</a>
    <h2>النقاط والمتصدرين</h2>
    <div class="card"><div class="gam"><div class="g"><div class="v">${xp}</div><div class="l">نقطة XP</div></div>
      <div class="g"><div class="v">${lv.name}</div><div class="l">مستواك</div></div>
      <div class="g"><div class="v">${J('ostadi_streak_' + phone, 5)}</div><div class="l">يوم متتالي</div></div></div>
      <div class="bar-row"><span class="bl">${next ? 'لـ «' + next.name + '»: ' + (next.min - xp) + ' نقطة' : 'أعلى مستوى'}</span><div class="bar"><i style="width:${pctL}%;background:#22D3EE"></i></div><b>${pctL}%</b></div>
      <p class="muted">+10 مشاهدة درس، +2 لكل إجابة صح، +20 امتحان، +5 لكل مهمة في الخطة.</p></div>
    <h3 class="section-title">الشارات (${bd.filter(b => b.ok).length}/${bd.length})</h3>
    <div class="bdgs">${bd.map(b => `<div class="bdg ${b.ok ? 'on' : ''}"><span>${b.i}</span><b>${b.n}</b><small>${b.d}</small></div>`).join('')}</div>
    <h3 class="section-title">لوحة المتصدرين ${simBadge('طلاب تجريبيين')}</h3>
    <div class="card">${board.map((r, i) => `<div class="lb ${r.me ? 'me' : ''}"><span class="rk">${i + 1}</span><span class="grow">${esc(r.n)}</span><b>${r.xp} XP</b></div>`).join('')}</div>`;
};

/* ---------- 14: parent account ---------- */
function parentSession() { return localStorage.getItem('ostadi_parent_phone'); }
PAGES.parent = function () {
  const pp = parentSession(); const parents = J('ostadi_parents', {});
  if (!pp || !parents[pp]) {
    app.innerHTML = `<div class="card" style="max-width:460px;margin:30px auto"><h2>حساب ولي الأمر ${simBadge('تجريبي')}</h2>
      <p class="muted">تابع أولادك واشترك لهم من مكان واحد. رقم تجريبي: <b>01099900001</b></p>
      <div class="field"><label>رقم موبايلك</label><input id="pp" placeholder="01099900001"></div>
      <button class="btn" onclick="parentLogin()">دخول</button></div>`; return;
  }
  const P = parents[pp]; const teachers = getTeachers();
  app.innerHTML = `
    <h2>أهلاً ${esc(P.name)} ${simBadge('تجريبي')}</h2>
    <p class="muted">أولادك على قِمّتي. تقدر تشترك لأي طفل وتدفع من حسابك.
      <a href="#/" class="lnk" onclick="localStorage.removeItem('ostadi_parent_phone')">خروج</a></p>
    ${P.children.map(c => {
      const xp = J('ostadi_xp_' + c.phone, 0); const subs = getSubs().filter(s => s.phone === c.phone);
      const st = J('ostadi_stats_' + c.phone + '_t1', {}); const rows = Object.keys(st).map(k => ({ k, p: Math.round(st[k].c / st[k].t * 100) })).sort((a, b) => a.p - b.p);
      return `<div class="card child">
        <h3>${esc(c.name)} <small class="muted">${levelOf(xp).name} - ${xp} XP</small></h3>
        <div class="muted">الاشتراكات: ${subs.length ? subs.map(s => esc(teacherById(s.teacherId).name) + ' (' + (s.status === 'active' ? 'مفعل' : 'قيد المراجعة') + ')').join('، ') : 'لا يوجد'}</div>
        ${rows.length ? rows.slice(0, 3).map(r => `<div class="bar-row"><span class="bl">${esc(r.k)}</span><div class="bar"><i style="width:${r.p}%;background:${barColor(r.p)}"></i></div><b>${r.p}%</b></div>`).join('') : ''}
        <div class="row" style="margin-top:10px">${teachers.filter(t => !subs.find(s => s.teacherId === t.id)).slice(0, 3).map(t => `<button class="btn sm ghost" onclick="payForChild('${c.phone}','${esc(c.name)}','${t.id}')">اشترك لـ ${esc(c.name.split(' ')[0])} مع ${esc(t.name)}</button>`).join('')}</div>
        ${typeof parentReportBtn === 'function' ? parentReportBtn(c) : ''}
      </div>`; }).join('')}`;
};
function parentLogin() {
  const v = document.getElementById('pp').value.trim();
  if (!J('ostadi_parents', {})[v]) { toast('الرقم غير مسجل. جرّب الرقم التجريبي'); return; }
  localStorage.setItem('ostadi_parent_phone', v); PAGES.parent();
}
function payForChild(phone, name, tid) { window._payFor = { phone, name }; openSubscribe(tid); }
