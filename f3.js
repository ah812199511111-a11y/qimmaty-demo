/* f3.js: features 2 (simulated payment), 11 (assistant, canned), 12 (parent weekly report preview). NO real gateway, API or WhatsApp. */
const SIM_NOTE = 'محاكاة: مفيش أي مبلغ بيتخصم ومفيش بوابة دفع حقيقية. دي تجربة شكل وخطوات بس.';
const METHODS = [{ id: 'vodafone', n: 'فودافون كاش' }, { id: 'instapay', n: 'إنستاباي' }, { id: 'fawry', n: 'فوري' }, { id: 'card', n: 'كارت بنكي' }];
function getPayments() { return J('ostadi_payments', []); }

function startPayment() {
  const o = orderTotals(); const t = teacherById(_order.tid); const pf = window._payFor;
  const ph0 = pf ? pf.phone : (getStudentSession() || ''); const nm0 = pf ? pf.name : '';
  _order.method = 'vodafone';
  const m = document.querySelector('.modal-bg .modal');
  m.innerHTML = `<h3>الدفع ${simBadge('محاكاة')}</h3>
    <div class="simnote">${SIM_NOTE}</div>
    <div class="total-box"><div><span>${esc(t.name)} - ${esc(_order.pkg.name)}</span><b>${o.base} ج.م</b></div>${o.disc ? `<div class="disc"><span>كوبون ${esc(_order.coupon)}</span><b>- ${o.disc} ج.م</b></div>` : ''}<div class="tot"><span>المطلوب</span><b>${o.total} ج.م</b></div></div>
    <div class="field"><label>${pf ? 'اسم الطالب (' + esc(pf.name) + ')' : 'اسم الطالب'}</label><input id="py-name" value="${esc(nm0)}" ${pf ? 'readonly' : ''}></div>
    <div class="field"><label>موبايل الطالب</label><input id="py-phone" value="${esc(ph0)}" ${pf ? 'readonly' : ''}></div>
    <div class="field"><label>طريقة الدفع</label><div class="methods">${METHODS.map(x => `<button type="button" class="meth ${x.id === 'vodafone' ? 'on' : ''}" onclick="pickMethod('${x.id}',this)">${x.n}</button>`).join('')}</div></div>
    <div id="py-extra"></div>
    <button class="btn" onclick="payConfirm()">ادفع ${o.total} ج.م (محاكاة)</button>
    <button class="btn gray" style="margin-right:8px" onclick="this.closest('.modal-bg').remove()">إلغاء</button>`;
  pickMethod('vodafone');
}
function pickMethod(id, el) {
  _order.method = id;
  if (el) { document.querySelectorAll('.meth').forEach(b => b.classList.remove('on')); el.classList.add('on'); }
  const x = {
    vodafone: '<div class="field"><label>رقم المحفظة</label><input value="01000000000"></div><div class="field"><label>رمز التأكيد (تجريبي)</label><input value="1234"></div>',
    instapay: '<div class="field"><label>عنوان إنستاباي</label><input value="test@instapay"></div>',
    fawry: '<div class="muted" style="margin-bottom:10px">هيتولّد كود فوري تجريبي. في النسخة الحقيقية هتدفع بيه في أي فرع.</div>',
    card: '<div class="field"><label>رقم الكارت (تجريبي)</label><input value="4242 4242 4242 4242"></div><div class="row"><input value="12/30"><input value="123"></div>'
  };
  document.getElementById('py-extra').innerHTML = x[id];
}
function payConfirm() {
  const name = document.getElementById('py-name').value.trim(); const phone = document.getElementById('py-phone').value.trim();
  if (!name || !/^01\d{9}$/.test(phone)) { toast('اكتب الاسم ورقم موبايل صحيح (11 رقم)'); return; }
  const m = document.querySelector('.modal-bg .modal');
  m.innerHTML = '<div class="verify"><div class="spin"></div><h3>جاري التحقق من الدفع...</h3><p class="muted">' + SIM_NOTE + '</p></div>';
  setTimeout(() => finishPayment(name, phone), 1800);
}
function finishPayment(name, phone) {
  const o = orderTotals(); const t = teacherById(_order.tid); const pf = window._payFor; const mt = METHODS.find(x => x.id === _order.method).n;
  const ref = 'QM-' + Math.random().toString(36).slice(2, 8).toUpperCase(); const date = new Date().toISOString().slice(0, 10);
  const subs = getSubs().filter(s => !(s.teacherId === t.id && s.phone === phone));
  subs.push({ id: 's' + Date.now(), teacherId: t.id, studentName: name, phone, ref, status: 'active', date, total: o.total, pkg: _order.pkg.name, months: _order.pkg.months, coupon: _order.coupon, method: mt, simulated: true });
  saveSubs(subs);
  S('ostadi_payments', getPayments().concat([{ ref, tid: t.id, name, phone, method: mt, total: o.total, pkg: _order.pkg.name, coupon: _order.coupon, date, by: pf ? 'ولي أمر' : 'الطالب' }]));
  if (_order.coupon) { const cs = getCoupons(t.id); const c = cs.find(x => x.code === _order.coupon); if (c) { c.used++; saveCoupons(t.id, cs); } }
  if (!pf) setStudentSession(phone);
  const m = document.querySelector('.modal-bg .modal');
  m.innerHTML = `<div class="receipt"><div class="ok">✔</div><h3>تم الدفع ${simBadge('محاكاة')}</h3>
    <div class="total-box"><div><span>رقم العملية</span><b>${ref}</b></div><div><span>المعلم</span><b>${esc(t.name)}</b></div><div><span>الباقة</span><b>${esc(_order.pkg.name)}</b></div>
    <div><span>الطالب</span><b>${esc(name)}</b></div><div><span>الطريقة</span><b>${mt}</b></div>${_order.coupon ? `<div class="disc"><span>كوبون</span><b>${esc(_order.coupon)}</b></div>` : ''}<div class="tot"><span>المدفوع</span><b>${o.total} ج.م</b></div></div>
    <p class="muted">${SIM_NOTE} الاشتراك اتفعّل تلقائيا.</p>
    <button class="btn" onclick="closePay('${t.id}',${pf ? 'true' : 'false'})">${pf ? 'رجوع لحساب ولي الأمر' : 'ابدأ المذاكرة'}</button></div>`;
}
function closePay(tid, parent) { document.querySelector('.modal-bg').remove(); window._payFor = null; if (parent) PAGES.parent(); else { location.hash = '#/teacher/' + tid; renderTeacher(tid); } }

DASH.push(function dashPayments(t) {
  const ps = getPayments().filter(p => p.tid === t.id).reverse();
  return `<div class="card"><h3>المدفوعات ${simBadge('محاكاة')}</h3>
    ${ps.length ? ps.map(p => `<div class="lb"><span class="grow">${esc(p.name)} <small class="muted">${esc(p.pkg)} - ${esc(p.method)}${p.coupon ? ' - ' + esc(p.coupon) : ''} - ${p.by}</small></span><b>${p.total} ج.م</b><small class="muted">${p.ref}</small></div>`).join('') : '<p class="muted">لسه مفيش مدفوعات. اشترك كطالب وهتظهر هنا.</p>'}
    <p class="muted">العمولة 15% بتتحسب على كل عملية. الأرقام دي من عمليات الدفع التجريبية.</p></div>`;
});

/* ---------- 12: parent weekly report preview ---------- */
function weeklyReport(phone, name, tid) {
  const t = teacherById(tid); const xp = J('ostadi_xp_' + phone, 0);
  const st = J('ostadi_stats_' + phone + '_' + tid, {}); const rows = Object.keys(st).map(k => ({ k, p: Math.round(st[k].c / st[k].t * 100) })).sort((a, b) => a.p - b.p);
  const w = (J('ostadi_watched_' + phone, []).filter(x => x.startsWith(tid + ':'))).length;
  const first = name.split(' ')[0]; const weak = rows[0]; const best = rows[rows.length - 1];
  return `السلام عليكم، معاك ${t.name} (${t.subject}).\nتقرير ${first} الأسبوع ده:\n- نقاطه: ${xp} XP (مستوى ${levelOf(xp).name})\n- دروس اتشافت: ${w} من ${t.lessons.length}\n` +
    (best ? `- أقوى موضوع: ${best.k} (${best.p}%)\n` : '') + (weak ? `- محتاج مراجعة: ${weak.k} (${weak.p}%)\n` : '') +
    (weak ? `\nنصيحتي: 15 دقيقة يوميا تدريب على «${weak.k}» هتفرق جدا. أنا متابع معاه.` : '\nاستمر، أداؤه كويس.') + '\nشكرا لمتابعتك.';
}
function showReport(phone, name, tid, canSend) {
  const txt = weeklyReport(phone, name, tid); const t = teacherById(tid);
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal"><h3>تقرير أسبوعي لولي الأمر ${simBadge('معاينة')}</h3>
    <div class="wa"><div class="wa-head"><b>${esc(t.name)}</b><small>واتساب (معاينة شكلية)</small></div><div class="wa-bubble">${esc(txt).replace(/\n/g, '<br>')}<small>الآن ✓✓</small></div></div>
    <p class="muted">محاكاة: الزر بيسجل الرسالة في السجل هنا بس. الإرسال الحقيقي على واتساب محتاج واتساب للأعمال وموافقة ولي الأمر ومعاك.</p>
    ${canSend ? `<button class="btn" onclick="simSend('${phone}','${esc(name)}','${tid}')">إرسال (محاكاة)</button>` : ''}
    <button class="btn gray" style="margin-right:8px" onclick="this.closest('.modal-bg').remove()">إغلاق</button></div>`;
  document.body.appendChild(bg);
}
function simSend(phone, name, tid) {
  S('ostadi_msglog', J('ostadi_msglog', []).concat([{ phone, name, tid, text: weeklyReport(phone, name, tid), at: new Date().toLocaleString('ar-EG'), simulated: true }]));
  document.querySelector('.modal-bg').remove(); toast('اتسجل في السجل. محاكاة: ما اتبعتش أي رسالة حقيقية'); if (location.hash.startsWith('#/dashboard')) renderDashboard();
}
function parentReportBtn(c) {
  const subs = getSubs().filter(s => s.phone === c.phone && s.status === 'active'); if (!subs.length) return '';
  const log = J('ostadi_msglog', []).filter(x => x.phone === c.phone);
  return `<div style="margin-top:10px"><button class="btn sm" onclick="showReport('${c.phone}','${esc(c.name)}','${subs[0].teacherId}',false)">معاينة تقرير الأسبوع</button>
    ${log.length ? `<small class="muted"> آخر تقرير اتسجل: ${esc(log[log.length - 1].at)} (محاكاة)</small>` : ''}</div>`;
}
DASH.push(function dashParentReports(t) {
  const act = getSubs().filter(s => s.teacherId === t.id && s.status === 'active'); const log = J('ostadi_msglog', []).filter(x => x.tid === t.id);
  return `<div class="card"><h3>تقارير أولياء الأمور الأسبوعية ${simBadge('محاكاة')}</h3>
    ${act.map(s => `<div class="lb"><span class="grow">${esc(s.studentName)} <small class="muted">${s.phone}</small></span><button class="btn sm ghost" onclick="showReport('${s.phone}','${esc(s.studentName)}','${t.id}',true)">معاينة وإرسال (محاكاة)</button></div>`).join('') || '<p class="muted">مفيش مشتركين.</p>'}
    <p class="muted" style="margin-top:8px">سجل الإرسال التجريبي: ${log.length} رسالة. ولا واحدة اتبعتت فعلا.</p></div>`;
});

/* ---------- 11: assistant (canned answers, no API) ---------- */
function assistantReply(q) {
  const s = q.trim();
  const expr = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const mm = expr.match(/[0-9+\-*/().\s]{3,}/);
  if (mm && /[+\-*/]/.test(mm[0]) && /^[0-9+\-*/().\s]+$/.test(mm[0])) { try { const v = Function('"use strict";return (' + mm[0] + ')')(); if (isFinite(v)) return 'الناتج = ' + (Math.round(v * 1e6) / 1e6) + '\nراجع الخطوات بإيدك وبعدين قارن.'; } catch (e) { } }
  const KB = [
    [/تناسب/, 'التناسب: لو أ/ب = ج/د يبقى أ×د = ب×ج (ضرب الطرفين في الوسطين). مثال: 3/5 = 6/س ← 3س = 30 ← س = 10. جرّب بنك الأسئلة على «التناسب».'],
    [/كسر|كسور/, 'للكسور: وحّد المقامات الأول قبل الجمع والطرح. للضرب: بسط×بسط ومقام×مقام. للقسمة: اضرب في مقلوب الكسر التاني.'],
    [/نسبي/, 'العدد النسبي هو أي عدد يتكتب أ/ب حيث ب ≠ 0. لجمع نسبيين وحّد المقامات، ولضربهم اضرب البسوط والمقامات.'],
    [/اشترك|اشتراك|باقة/, 'تقدر تشترك من صفحة المعلم: شهري أو ترم أو سنة، والباقات الأطول أوفر. وفيه كوبونات خصم من المعلم.'],
    [/كوبون|خصم/, 'اكتب كود الكوبون في شاشة الاشتراك (مثلا QIMMA20) وهيتخصم تلقائيا لو لسه صالح.'],
    [/خطة|جدول|اذاكر|أذاكر|مذاكرة/, 'افتح «خطتي الذكية» من صفحة المعلم: بتبنيلك مهام الأسبوع من نقاط ضعفك، وكل مهمة بتديك 5 XP.'],
    [/امتحان|اختبار/, 'قبل الامتحان: راجع «بنك أخطائي»، وحل أسئلة أضعف موضوع، ونام كويس. الامتحان بيديك 20 XP.'],
    [/نقاط|xp|مستوى|شارة|شارات/, 'النقاط: +10 مشاهدة درس، +2 إجابة صح، +20 امتحان، +5 مهمة. شوف «النقاط والمتصدرين».'],
    [/مرحبا|اهلا|أهلا|سلام|هاي/, 'أهلا بيك! أنا مساعد قِمّتي التجريبي. اسألني عن موضوع في الدرس أو اكتب مسألة حسابية.']
  ];
  const k = KB.find(x => x[0].test(s)); if (k) return k[1];
  return 'مساعد تجريبي: لسه مش فاهم سؤالك. جرّب تسأل عن (التناسب، الكسور، الأعداد النسبية، الخطة، الامتحان، الاشتراك) أو اكتب مسألة زي 12×7+5.';
}
function toggleAssistant() { document.getElementById('as-panel').classList.toggle('open'); }
function askAssistant(e) {
  e && e.preventDefault(); const i = document.getElementById('as-in'); const q = i.value.trim(); if (!q) return; i.value = '';
  const box = document.getElementById('as-msgs');
  box.insertAdjacentHTML('beforeend', `<div class="am me">${esc(q)}</div>`);
  const a = assistantReply(q);
  setTimeout(() => { box.insertAdjacentHTML('beforeend', `<div class="am bot">${esc(a).replace(/\n/g, '<br>')}</div>`); box.scrollTop = box.scrollHeight; }, 500);
  box.scrollTop = box.scrollHeight;
}
(function mountAssistant() {
  const d = document.createElement('div');
  d.innerHTML = `<button id="as-fab" onclick="toggleAssistant()" aria-label="المساعد">؟ اسأل</button>
  <div id="as-panel"><div class="as-head"><b>مساعد قِمّتي</b>${simBadge('تجريبي')}<button onclick="toggleAssistant()" class="as-x">×</button></div>
  <div class="as-note">إجابات جاهزة وحاسبة بسيطة، مش ذكاء اصطناعي حقيقي ومفيش اتصال بأي خدمة.</div>
  <div id="as-msgs"><div class="am bot">أهلا! اسألني عن التناسب أو الكسور أو اكتب مسألة زي 12×7+5.</div></div>
  <form onsubmit="askAssistant(event)" class="as-form"><input id="as-in" placeholder="اكتب سؤالك..." autocomplete="off"><button class="btn sm">إرسال</button></form></div>`;
  document.body.appendChild(d);
})();
