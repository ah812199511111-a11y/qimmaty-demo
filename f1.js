/* f1.js: core helpers + features 3 (coupons & packages), 5 (question bank & weak-point analysis), 6 (teacher reports) */
window.PAGES = window.PAGES || {};
window.TOOLS = window.TOOLS || [];
window.DASH = window.DASH || [];

const _route0 = route;
route = function () {
  applyBrand();
  const [_, page, arg] = (location.hash || '#/').split('/');
  if (PAGES[page]) return PAGES[page](arg ? decodeURIComponent(arg) : arg);
  return _route0();
};

function J(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } }
function S(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
function ph() { return getStudentSession() || 'anon'; }
function simBadge(t) { return '<span class="sim-badge">' + (t || 'محاكاة') + '</span>'; }
function toast(msg) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg;
  document.body.appendChild(d); setTimeout(() => d.remove(), 3200);
}
const LEVELS = [
  { min: 0, name: 'مبتدئ' }, { min: 100, name: 'مجتهد' }, { min: 300, name: 'متفوق' },
  { min: 600, name: 'نجم' }, { min: 1000, name: 'بطل' }, { min: 2000, name: 'أسطورة' }
];
function levelOf(xp) { let l = LEVELS[0]; LEVELS.forEach(x => { if (xp >= x.min) l = x; }); return l; }
function getXP() { return J('ostadi_xp_' + ph(), 0); }
function addXP(n) { S('ostadi_xp_' + ph(), getXP() + n); }

/* ---------- seed demo data once ---------- */
(function seedF1() {
  if (localStorage.getItem('ostadi_f1_seed') === 'v1') return;
  S('ostadi_xp_01055500011', 450);
  S('ostadi_stats_01055500011_t1', {
    'الأعداد النسبية': { c: 7, t: 10 }, 'التناسب': { c: 3, t: 8 },
    'الكسور': { c: 5, t: 6 }, 'الضرب والقسمة': { c: 4, t: 5 }
  });
  localStorage.setItem('ostadi_f1_seed', 'v1');
})();

/* ---------- packages & coupons (feature 3) ---------- */
function getPackages(t) {
  return J('ostadi_pkgs_' + t.id, [
    { id: 'm1', name: 'شهري', months: 1, price: t.price },
    { id: 'm4', name: 'ترم (4 شهور)', months: 4, price: Math.round(t.price * 4 * 0.85) },
    { id: 'm9', name: 'سنة (9 شهور)', months: 9, price: Math.round(t.price * 9 * 0.7) }
  ]);
}
function getCoupons(tid) { return J('ostadi_coupons_' + tid, [{ code: 'QIMMA20', pct: 20, used: 3, max: 50 }]); }
function saveCoupons(tid, c) { S('ostadi_coupons_' + tid, c); }

function openSubscribe(tid) {
  const t = teacherById(tid);
  const pk = getPackages(t);
  window._order = { tid, pkg: pk[0], coupon: null, pct: 0 };
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `
    <div class="modal">
      <h3>الاشتراك في منصة ${esc(t.name)}</h3>
      <div class="field"><label>اختار الباقة</label>
        ${pk.map((p, i) => `<label class="pkg"><input type="radio" name="pkg" value="${p.id}" ${i === 0 ? 'checked' : ''} onchange="pickPkg('${p.id}')">
          <span class="grow"><b>${esc(p.name)}</b><small>${p.months} ${p.months === 1 ? 'شهر' : 'شهور'}${p.months > 1 ? ' - توفير ' + Math.round((1 - p.price / (t.price * p.months)) * 100) + '%' : ''}</small></span>
          <b class="pk-price">${p.price} ج.م</b></label>`).join('')}
      </div>
      <div class="field"><label>كوبون خصم (اختياري)</label>
        <div class="row"><input id="cp-code" placeholder="مثال: QIMMA20"><button class="btn sm ghost" onclick="applyCoupon()">تطبيق</button></div>
        <div id="cp-msg" class="muted"></div>
      </div>
      <div class="total-box" id="order-total"></div>
      <button class="btn" onclick="startPayment()">تابع للدفع</button>
      <button class="btn gray" style="margin-right:8px" onclick="this.closest('.modal-bg').remove()">إلغاء</button>
    </div>`;
  document.body.appendChild(bg);
  refreshTotal();
}
function pickPkg(id) { const t = teacherById(_order.tid); _order.pkg = getPackages(t).find(p => p.id === id); refreshTotal(); }
function orderTotals() {
  const base = _order.pkg.price; const disc = Math.round(base * _order.pct / 100);
  return { base, disc, total: base - disc };
}
function refreshTotal() {
  const o = orderTotals();
  document.getElementById('order-total').innerHTML =
    `<div><span>سعر الباقة</span><b>${o.base} ج.م</b></div>` +
    (o.disc ? `<div class="disc"><span>خصم الكوبون (${_order.pct}%)</span><b>- ${o.disc} ج.م</b></div>` : '') +
    `<div class="tot"><span>الإجمالي</span><b>${o.total} ج.م</b></div>`;
}
function applyCoupon() {
  const code = document.getElementById('cp-code').value.trim().toUpperCase();
  const msg = document.getElementById('cp-msg');
  const c = getCoupons(_order.tid).find(x => x.code.toUpperCase() === code);
  if (!code) { msg.textContent = ''; return; }
  if (!c) { msg.textContent = 'الكوبون غير صحيح'; msg.className = 'muted bad'; _order.coupon = null; _order.pct = 0; }
  else if (c.used >= c.max) { msg.textContent = 'الكوبون انتهى عدد استخداماته'; msg.className = 'muted bad'; _order.coupon = null; _order.pct = 0; }
  else { _order.coupon = c.code; _order.pct = c.pct; msg.textContent = 'تم تطبيق خصم ' + c.pct + '%'; msg.className = 'muted good'; }
  refreshTotal();
}
/* payment step: replaced in f3.js by the simulated gateway. Fallback = manual transfer request. */
function startPayment() {
  const o = orderTotals(); const t = teacherById(_order.tid);
  const name = prompt('اسم الطالب:'); if (!name) return;
  const phone = getStudentSession() || prompt('رقم الموبايل:'); if (!phone) return;
  const subs = getSubs();
  subs.push({ id: 's' + Date.now(), teacherId: t.id, studentName: name, phone, ref: 'MANUAL', status: 'pending', date: new Date().toISOString().slice(0, 10), total: o.total, pkg: _order.pkg.name, coupon: _order.coupon });
  saveSubs(subs); setStudentSession(phone);
  document.querySelector('.modal-bg').remove(); renderTeacher(t.id);
}

/* ---------- question bank (feature 5) ---------- */
const DEFAULT_BANK_T1 = [
  ['الأعداد النسبية', 'ناتج 5 + (-3) يساوي:', ['2', '-2', '8', '-8'], 0],
  ['الأعداد النسبية', 'أكبر الأعداد التالية هو:', ['-1/2', '-3/4', '0', '-2'], 2],
  ['الأعداد النسبية', 'الصورة العشرية للعدد 3/4 هي:', ['0.25', '0.5', '0.75', '1.25'], 2],
  ['التناسب', 'إذا كان 3 كراسات بـ 15 جنيه، فثمن 7 كراسات:', ['30', '35', '40', '45'], 1],
  ['التناسب', 'إذا كان س : 4 = 6 : 8 فإن س =', ['2', '3', '4', '6'], 1],
  ['التناسب', 'سيارة تقطع 120 كم في ساعتين، فكم تقطع في 5 ساعات بنفس السرعة؟', ['240', '300', '360', '600'], 1],
  ['التناسب', 'في التناسب العكسي، إذا زاد أحد المتغيرين فإن الآخر:', ['يزيد', 'يقل', 'يثبت', 'يتضاعف دائما'], 1],
  ['الكسور', 'الكسر المكافئ لـ 2/3 هو:', ['4/9', '6/9', '3/2', '4/5'], 1],
  ['الكسور', 'ناتج 1/2 + 1/4 =', ['2/6', '3/4', '1/6', '2/4'], 1],
  ['الضرب والقسمة', 'ناتج (-4) × (-6):', ['-24', '24', '-10', '10'], 1],
  ['الضرب والقسمة', 'ناتج (-12) ÷ 3:', ['4', '-4', '36', '-36'], 1],
  ['الضرب والقسمة', 'ناتج (-5) × 3:', ['15', '-15', '-8', '8'], 1]
];
function getBank(t) {
  const saved = J('ostadi_bank_' + t.id, null);
  if (saved) return saved;
  if (t.id === 't1') return DEFAULT_BANK_T1.map(a => ({ topic: a[0], q: a[1], options: a[2], correct: a[3] }));
  return (t.exam ? t.exam.questions : []).map(q => ({ topic: t.subject, q: q.q, options: q.options, correct: q.correct }));
}
function statsKey(tid) { return 'ostadi_stats_' + ph() + '_' + tid; }
function mistakesKey(tid) { return 'ostadi_mist_' + ph() + '_' + tid; }
function recordAnswer(tid, topic, ok, q) {
  const st = J(statsKey(tid), {});
  st[topic] = st[topic] || { c: 0, t: 0 }; st[topic].t++; if (ok) st[topic].c++;
  S(statsKey(tid), st);
  let m = J(mistakesKey(tid), []);
  if (!ok) { if (!m.find(x => x.q.q === q.q)) m.push({ topic, q }); }
  else m = m.filter(x => x.q.q !== q.q);
  S(mistakesKey(tid), m);
  if (ok) addXP(2);
}
function topicBars(tid) {
  const st = J(statsKey(tid), {});
  const rows = Object.keys(st).map(k => ({ k, p: Math.round(st[k].c / st[k].t * 100), n: st[k].t })).sort((a, b) => a.p - b.p);
  return rows;
}
function barColor(p) { return p < 50 ? '#f87171' : p < 75 ? '#22D3EE' : '#B6F23A'; }

PAGES.bank = function (arg) {
  const [tid, topicSel] = (arg || '').split(':');
  const t = teacherById(tid); if (!t) return renderHome();
  const sub = mySub(tid);
  if (!sub || sub.status !== 'active') { location.hash = '#/teacher/' + tid; return; }
  const bank = getBank(t);
  const topics = [...new Set(bank.map(b => b.topic))];
  const list = bank.filter(b => !topicSel || b.topic === topicSel).slice(0, 6);
  const mist = J(mistakesKey(tid), []);
  window._bankList = list; window._bankTid = tid;
  app.innerHTML = `
    <a class="back" href="#/teacher/${tid}">← ${esc(t.name)}</a>
    <h3 class="section-title">بنك الأسئلة</h3>
    <div class="chips">
      <button class="chip ${!topicSel ? 'active' : ''}" onclick="location.hash='#/bank/${tid}'">كل المواضيع</button>
      ${topics.map(x => `<button class="chip ${x === topicSel ? 'active' : ''}" onclick="location.hash='#/bank/${tid}:${encodeURIComponent(x)}'">${esc(x)}</button>`).join('')}
    </div>
    <div id="bank-q">
      ${list.length ? list.map((q, qi) => `
        <div class="quiz-q">
          <div class="muted" style="font-size:13px">${esc(q.topic)}</div>
          <b>${qi + 1}. ${esc(q.q)}</b>
          ${q.options.map((o, oi) => `<button class="opt" data-q="${qi}" data-o="${oi}" onclick="bankPick(${qi},${oi})">${esc(o)}</button>`).join('')}
        </div>`).join('') : '<p class="muted">مفيش أسئلة في البنك لسه. المعلم بيضيف أسئلة من لوحته.</p>'}
    </div>
    <h3 class="section-title">بنك أخطائي (${mist.length})</h3>
    ${mist.length ? mist.map(m => `<div class="lesson"><div class="num">✗</div><div class="grow"><div>${esc(m.q.q)}</div><div class="meta">${esc(m.topic)} - الإجابة الصحيحة: ${esc(m.q.options[m.q.correct])}</div></div></div>`).join('') : '<p class="muted">مفيش أخطاء متسجلة. استمر!</p>'}
  `;
};
function bankPick(qi, oi) {
  const q = _bankList[qi];
  const btns = document.querySelectorAll(`.opt[data-q="${qi}"]`);
  if (btns[0].dataset.done) return;
  btns.forEach(b => { b.dataset.done = 1; const o = +b.dataset.o; if (o === q.correct) b.classList.add('correct'); else if (o === oi) b.classList.add('wrong'); });
  const ok = oi === q.correct;
  recordAnswer(_bankTid, q.topic, ok, q);
  toast(ok ? 'إجابة صحيحة +2 XP' : 'اتسجلت في بنك أخطائك');
}

/* teacher page extras: tools bar + weak-point analysis */
const _rt0 = renderTeacher;
renderTeacher = function (id) {
  _rt0(id);
  try { teacherExtras(id); } catch (e) { console.error(e); }
};
function teacherExtras(id) {
  const t = teacherById(id); const sub = mySub(id);
  if (!t || !sub || sub.status !== 'active') return;
  const head = document.querySelector('.teacher-head'); if (!head) return;
  const rows = topicBars(id);
  const weak = rows.filter(r => r.p < 60)[0];
  const tools = [{ label: 'بنك الأسئلة', href: '#/bank/' + id }].concat(TOOLS.map(x => ({ label: x.label, href: x.href(t) })));
  head.insertAdjacentHTML('afterend', `
    <div class="tools-bar">${tools.map(x => `<a class="btn sm ghost" href="${x.href}">${x.label}</a>`).join('')}</div>
    ${rows.length ? `<div class="card analysis">
      <h3>تحليل نقاط الضعف</h3>
      ${rows.map(r => `<div class="bar-row"><span class="bl">${esc(r.k)}</span><div class="bar"><i style="width:${r.p}%;background:${barColor(r.p)}"></i></div><b>${r.p}%</b></div>`).join('')}
      ${weak ? `<p class="muted" style="margin-top:10px">أضعف موضوع: <b>${esc(weak.k)}</b> (${weak.p}%). <a href="#/bank/${id}:${encodeURIComponent(weak.k)}" class="lnk">تدرّب عليه دلوقتي</a></p>` : '<p class="muted">مستواك ممتاز في كل المواضيع.</p>'}
    </div>` : ''}`);
}
/* exam results feed the analysis too */
const _grade0 = gradeExam;
gradeExam = function (tid) {
  _grade0(tid);
  const t = teacherById(tid);
  t.exam.questions.forEach((q, qi) => {
    const picked = window._answers[qi];
    recordAnswer(tid, 'امتحان ' + t.exam.title, picked === q.correct, { q: q.q, options: q.options, correct: q.correct });
  });
  addXP(20);
};

/* ---------- teacher dashboard: reports (6), packages & coupons (3), question bank (5) ---------- */
const _rd0 = renderDashboard;
renderDashboard = function () {
  _rd0();
  const tid = getTeacherSession(); if (!tid) return;
  const t = teacherById(tid);
  const html = [dashReports, dashPackages, dashCoupons, dashBank].concat(DASH).map(f => { try { return f(t); } catch (e) { console.error(e); return ''; } }).join('');
  app.insertAdjacentHTML('beforeend', html);
};
function dashReports(t) {
  const n = [6, 9, 14, 18, 23, 29];
  const months = ['يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر'];
  const rev = n.map(x => x * t.price);
  const max = Math.max.apply(null, rev);
  const net = Math.round(rev[5] * (100 - COMMISSION) / 100);
  return `
  <h3 class="section-title">التقارير والإحصائيات ${simBadge('أرقام توضيحية')}</h3>
  <div class="stats">
    <div class="stat"><div class="num">${rev[5]} ج.م</div><div class="lbl">إيراد الشهر الحالي (تقديري)</div></div>
    <div class="stat"><div class="num">${net} ج.م</div><div class="lbl">صافي بعد العمولة</div></div>
    <div class="stat"><div class="num">+${n[5] - n[4]}</div><div class="lbl">طلاب جدد هذا الشهر</div></div>
    <div class="stat"><div class="num">84%</div><div class="lbl">نسبة تجديد الاشتراك</div></div>
  </div>
  <div class="card">
    <h3 style="margin-bottom:12px">الإيراد آخر 6 شهور</h3>
    <div class="chart">${rev.map((v, i) => `<div class="col"><b>${v}</b><i style="height:${Math.round(v / max * 130)}px"></i><span>${months[i]}</span></div>`).join('')}</div>
  </div>
  <div class="card" style="margin-top:16px">
    <h3 style="margin-bottom:12px">أكتر الدروس مشاهدة</h3>
    ${t.lessons.map((l, i) => { const v = Math.round(t.students * (1.3 - 0.3 * i)); return `<div class="bar-row"><span class="bl">${esc(l.title.slice(0, 30))}</span><div class="bar"><i style="width:${Math.round(v / (t.students * 1.3) * 100)}%;background:#B6F23A"></i></div><b>${v}</b></div>`; }).join('')}
  </div>
  <button class="btn ghost" style="margin-top:14px" onclick="exportCSV('${t.id}')">تصدير الطلاب والأرباح (Excel / CSV)</button>`;
}
function exportCSV(tid) {
  const t = teacherById(tid);
  const rows = [['الطالب', 'الموبايل', 'الباقة', 'المبلغ', 'الحالة', 'التاريخ']];
  getSubs().filter(s => s.teacherId === tid).forEach(s => rows.push([s.studentName, s.phone, s.pkg || 'شهري', s.total || t.price, s.status, s.date]));
  const csv = '\ufeff' + rows.map(r => r.join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'qimmaty-' + tid + '.csv'; a.click();
  toast('تم تنزيل ملف الطلاب والأرباح');
}
function dashPackages(t) {
  const pk = getPackages(t);
  return `
  <h3 class="section-title">الباقات والأسعار</h3>
  <div class="card">
    <p class="muted" style="margin-bottom:10px">حدد سعر كل باقة، والطالب يختار الأنسب له ويشوف التوفير تلقائيا.</p>
    ${pk.map(p => `<div class="row pk-edit"><b class="pn">${esc(p.name)}</b><input type="number" id="pk-${p.id}" value="${p.price}"><span class="muted">ج.م (${p.months} ${p.months === 1 ? 'شهر' : 'شهور'})</span></div>`).join('')}
    <button class="btn sm" style="margin-top:10px" onclick="savePackages('${t.id}')">حفظ الأسعار</button>
  </div>`;
}
function savePackages(tid) {
  const t = teacherById(tid);
  const pk = getPackages(t).map(p => ({ ...p, price: +document.getElementById('pk-' + p.id).value || p.price }));
  S('ostadi_pkgs_' + tid, pk); toast('تم حفظ الباقات');
}
function dashCoupons(t) {
  const cs = getCoupons(t.id);
  return `
  <h3 class="section-title">كوبونات الخصم</h3>
  <div class="card">
    ${cs.length ? `<table><tr><th>الكود</th><th>الخصم</th><th>الاستخدام</th><th></th></tr>
      ${cs.map((c, i) => `<tr><td><b>${esc(c.code)}</b></td><td>${c.pct}%</td><td>${c.used} من ${c.max}</td><td><button class="btn red sm" onclick="delCoupon('${t.id}',${i})">حذف</button></td></tr>`).join('')}</table>` : '<p class="muted">مفيش كوبونات.</p>'}
    <div class="row" style="margin-top:14px">
      <input id="cp-new-code" placeholder="كود الكوبون (مثال: RAMADAN30)">
      <input id="cp-new-pct" type="number" placeholder="الخصم %" style="max-width:110px">
      <input id="cp-new-max" type="number" placeholder="عدد المرات" style="max-width:120px">
      <button class="btn sm" onclick="addCoupon('${t.id}')">إضافة</button>
    </div>
  </div>`;
}
function addCoupon(tid) {
  const code = document.getElementById('cp-new-code').value.trim().toUpperCase();
  const pct = +document.getElementById('cp-new-pct').value; const max = +document.getElementById('cp-new-max').value || 50;
  if (!code || !(pct > 0 && pct <= 90)) { toast('اكتب كود وخصم بين 1 و 90'); return; }
  const cs = getCoupons(tid); cs.push({ code, pct, used: 0, max }); saveCoupons(tid, cs); renderDashboard();
}
function delCoupon(tid, i) { const cs = getCoupons(tid); cs.splice(i, 1); saveCoupons(tid, cs); renderDashboard(); }
function dashBank(t) {
  const b = getBank(t);
  return `
  <h3 class="section-title">بنك الأسئلة (${b.length} سؤال)</h3>
  <div class="card" style="max-width:640px">
    <div class="field"><label>السؤال</label><input id="bq-q" placeholder="اكتب السؤال"></div>
    <div class="field"><label>الموضوع</label><input id="bq-topic" placeholder="مثال: التناسب"></div>
    <div class="field"><label>الاختيارات (واحد لكل خانة)</label>
      <div class="opts4">${[0, 1, 2, 3].map(i => `<input id="bq-o${i}" placeholder="اختيار ${i + 1}">`).join('')}</div></div>
    <div class="field"><label>الإجابة الصحيحة</label><select id="bq-c"><option value="0">الاختيار 1</option><option value="1">الاختيار 2</option><option value="2">الاختيار 3</option><option value="3">الاختيار 4</option></select></div>
    <button class="btn" onclick="addBankQ('${t.id}')">أضف للبنك</button>
    <p class="muted" style="margin-top:10px">آخر سؤال: ${b.length ? esc(b[b.length - 1].q) : '-'}</p>
  </div>`;
}
function addBankQ(tid) {
  const t = teacherById(tid);
  const q = document.getElementById('bq-q').value.trim();
  const topic = document.getElementById('bq-topic').value.trim() || t.subject;
  const options = [0, 1, 2, 3].map(i => document.getElementById('bq-o' + i).value.trim());
  if (!q || options.some(o => !o)) { toast('املأ السؤال والاختيارات الأربعة'); return; }
  const b = getBank(t); b.push({ topic, q, options, correct: +document.getElementById('bq-c').value });
  S('ostadi_bank_' + tid, b); toast('اتضاف السؤال للبنك'); renderDashboard();
}
