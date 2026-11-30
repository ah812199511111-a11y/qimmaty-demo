/* f4.js: differentiators (demo/simulated): 1 tutor, 2 voice summary, 3 weekly challenge, 4 in-video questions, 5 revision mode, 6 teacher branding, 7 free trial. */
function lessonMin(l) { return parseInt(l.duration) || 99; }
function lessonsForTopic(t, topic) {
  const words = topic.replace(/^امتحان\s.*/, '').split(/\s+/).map(w => w.replace(/^ال/, '')).filter(w => w.length >= 3);
  return t.lessons.filter(l => words.some(w => l.title.indexOf(w) >= 0)).sort((a, b) => lessonMin(a) - lessonMin(b));
}
/* ---- 1: weak-point tutor ---- */
const _ra0 = recordAnswer;
recordAnswer = function (tid, topic, ok, q) {
  _ra0(tid, topic, ok, q);
  const wk = 'ostadi_week_' + ph() + '_' + tid; const cur = J(wk, { n: 0 }); cur.n++; S(wk, cur);
  if (!ok) { const l = lessonsForTopic(teacherById(tid), topic)[0]; if (l) setTimeout(() => toast('نصيحة المدرّس الذكي: راجع «' + l.title + '» (' + l.duration + ')'), 700); }
};
const _rt1 = renderTeacher;
renderTeacher = function (id) {
  _rt1(id);
  try {
    const t = teacherById(id); const an = document.querySelector('.analysis'); if (!an || !mySub(id)) return;
    const weak = topicBars(id).filter(r => r.p < 75);
    const items = weak.map(w => ({ w, l: lessonsForTopic(t, w.k)[0] })).filter(x => x.l);
    if (!items.length) return;
    an.insertAdjacentHTML('afterend', `<div class="card"><h3>المدرّس الذكي ${simBadge('تجريبي')}</h3><p class="muted">أقصر درس عند المعلم لكل نقطة ضعف عندك:</p>
      ${items.map(x => `<div class="lb"><span class="grow">${esc(x.w.k)} <small class="muted">(${x.w.p}%)</small><br><small>راجع: ${esc(x.l.title)} - ${esc(x.l.duration)}</small></span><a class="btn sm" href="#/lesson/${id}:${x.l.id}">شاهد</a></div>`).join('')}
      <p class="muted">الربط بين الموضوع والدرس بالكلمات المفتاحية في عنوان الدرس. المعلم يقدر يربطها بنفسه في النسخة الحقيقية.</p></div>`);
  } catch (e) { console.error(e); }
};

/* ---- 2: voice summary on parent report ---- */
const _sr0 = showReport;
showReport = function (phone, name, tid, can) {
  _sr0(phone, name, tid, can);
  const m = document.querySelector('.modal-bg:last-of-type .modal'); if (!m) return;
  m.querySelector('.wa').insertAdjacentHTML('afterend', `<button class="btn sm ghost" onclick="speakReport('${phone}','${esc(name)}','${tid}')">▶ ملخص صوتي (30 ثانية)</button> <small class="muted">محاكاة بصوت المتصفح، مش صوت المعلم الحقيقي.</small>`);
};
function speakReport(phone, name, tid) {
  const txt = weeklyReport(phone, name, tid).split('\n').slice(0, 5).join('. ');
  if (!('speechSynthesis' in window)) { toast('المتصفح ده مش بيدعم الصوت'); return; }
  const u = new SpeechSynthesisUtterance(txt); u.lang = 'ar-EG'; speechSynthesis.cancel(); speechSynthesis.speak(u); toast('بيتشغل الملخص الصوتي (محاكاة)');
}

/* ---- 3: weekly challenge ---- */
TOOLS.push({ label: 'تحدي الأسبوع', href: t => '#/challenge/' + t.id });
function getChal(tid) { return J('ostadi_chal_' + tid, { title: 'حلّ 30 سؤال هذا الأسبوع', goal: 30, prize: 'كارت شحن 50 جنيه + ملزمة مجانية' }); }
PAGES.challenge = function (tid) {
  const t = teacherById(tid); const c = getChal(tid); const me = J('ostadi_week_' + ph() + '_' + tid, { n: ph() === '01055500011' ? 12 : 0 }).n;
  const rows = [{ n: 'ملك طارق', v: 34 }, { n: 'آدم محمود', v: 28 }, { n: 'جنى هشام', v: 22 }, { n: 'سلمى ياسر', v: 15 }, { n: 'نور حسن', v: 9 }, { n: 'أنت', v: me, me: 1 }].sort((a, b) => b.v - a.v);
  const pct = Math.min(100, Math.round(me / c.goal * 100));
  app.innerHTML = `<a class="back" href="#/teacher/${tid}">← ${esc(t.name)}</a><h2>تحدي الأسبوع ${simBadge('تجريبي')}</h2>
    <div class="card"><h3>${esc(c.title)}</h3><p>الجائزة من ${esc(t.name)}: <b class="hl">${esc(c.prize)}</b></p>
      <div class="bar-row"><span class="bl">تقدمك</span><div class="bar"><i style="width:${pct}%;background:#B6F23A"></i></div><b>${me}/${c.goal}</b></div>
      <a class="btn sm" href="#/bank/${tid}">كمّل التحدي في بنك الأسئلة</a></div>
    <h3 class="section-title">ترتيب طلاب ${esc(t.name)} ${simBadge('طلاب تجريبيين')}</h3>
    <div class="card">${rows.map((r, i) => `<div class="lb ${r.me ? 'me' : ''}"><span class="rk">${i + 1}</span><span class="grow">${esc(r.n)}</span><b>${r.v} سؤال</b>${i === 0 ? '<small class="hl">الجائزة</small>' : ''}</div>`).join('')}</div>
    <p class="muted">الجائزة بيسلمها المعلم بنفسه. المنصة مش بتدفع جوائز.</p>`;
};
DASH.push(function dashChallenge(t) {
  const c = getChal(t.id);
  return `<div class="card"><h3>تحدي الأسبوع والجائزة</h3>
    <div class="field"><label>عنوان التحدي</label><input id="ch-t" value="${esc(c.title)}"></div>
    <div class="row"><input id="ch-g" type="number" value="${c.goal}" style="max-width:110px"><input id="ch-p" value="${esc(c.prize)}" placeholder="الجائزة"></div>
    <button class="btn sm" style="margin-top:8px" onclick="saveChal('${t.id}')">حفظ التحدي</button></div>`;
});
function saveChal(tid) { S('ostadi_chal_' + tid, { title: document.getElementById('ch-t').value, goal: +document.getElementById('ch-g').value || 30, prize: document.getElementById('ch-p').value }); toast('اتحفظ التحدي'); }

/* ---- 4: in-video questions ---- */
const VQ = {
  l1: { at: 2, topic: 'الأعداد النسبية', q: 'ناتج 5 + (-3) يساوي:', o: ['2', '-2', '8'], c: 0, hint: 'الإشارة السالبة بتنقص من الموجب.' },
  l2: { at: 2, topic: 'الضرب والقسمة', q: 'ناتج (-4) × (-6):', o: ['-24', '24', '10'], c: 1, hint: 'سالب × سالب = موجب.' },
  l3: { at: 2, topic: 'التناسب', q: 'لو 3/5 = 6/س فـ س =', o: ['5', '10', '15'], c: 1, hint: 'اضرب الطرفين في الوسطين: 3س = 30.' }
};
const _rl0 = renderLesson;
renderLesson = function (arg) {
  _rl0(arg);
  const [tid, lid] = (arg || '').split(':'); const w = document.querySelector('.player-wrap'); if (!w) return;
  const q = VQ[lid] || { at: 2, topic: 'عام', q: 'فهمت الجزء اللي فات؟', o: ['أيوه', 'محتاج أعيد'], c: 0, hint: 'ارجع ثواني وشوفه تاني.' };
  w.insertAdjacentHTML('afterend', `<div class="muted" style="margin:8px 0">أسئلة داخل الفيديو ${simBadge('تجريبي')}: الفيديو بيقف ويسألك. <button class="btn sm ghost" onclick="videoQ('${tid}','${lid}')">جرّب السؤال دلوقتي</button></div>`);
  const v = w.querySelector('video'); let shown = false;
  v.addEventListener('timeupdate', () => { if (!shown && v.currentTime >= q.at) { shown = true; v.pause(); videoQ(tid, lid); } });
};
function videoQ(tid, lid) {
  const q = VQ[lid] || { topic: 'عام', q: 'فهمت الجزء اللي فات؟', o: ['أيوه', 'محتاج أعيد'], c: 0, hint: 'ارجع ثواني وشوفه تاني.' };
  const w = document.querySelector('.player-wrap'); const v = w.querySelector('video'); if (v) v.pause();
  const old = w.querySelector('.vq'); if (old) old.remove();
  w.insertAdjacentHTML('beforeend', `<div class="vq"><div class="vq-in"><small>الفيديو وقف عشان سؤال</small><b>${esc(q.q)}</b>
    ${q.o.map((o, i) => `<button class="opt" onclick="vqPick('${tid}','${lid}',${i},this)">${esc(o)}</button>`).join('')}<div class="vq-msg"></div></div></div>`);
}
function vqPick(tid, lid, i, el) {
  const q = VQ[lid] || { topic: 'عام', q: 'فهمت؟', o: [], c: i, hint: '' }; const ok = i === q.c; const box = el.closest('.vq-in');
  if (q.topic !== 'عام') recordAnswer(tid, q.topic, ok, { q: q.q, options: q.o, correct: q.c });
  if (ok) { box.querySelector('.vq-msg').innerHTML = '<span class="good">إجابة صح +3 XP. كمّل الفيديو</span>'; addXP(3); setTimeout(() => { el.closest('.vq').remove(); const v = document.querySelector('.player-wrap video'); if (v) v.play().catch(() => { }); }, 1200); }
  else box.querySelector('.vq-msg').innerHTML = '<span class="bad">غلط. تلميح: ' + esc(q.hint) + '</span>';
}

/* ---- 5: exam-eve revision mode ---- */
TOOLS.push({ label: 'مراجعة ليلة الامتحان', href: t => '#/revise/' + t.id });
const SUMMARY = { l1: ['العدد النسبي = أ/ب حيث ب ≠ 0', 'كل عدد صحيح هو عدد نسبي', 'لمقارنة نسبيين وحّد المقامات'], l2: ['للجمع والطرح وحّد المقامات', 'سالب × سالب = موجب', 'القسمة = الضرب في المقلوب'], l3: ['التناسب: أ/ب = ج/د ← أ×د = ب×ج', 'التناسب العكسي: حاصل الضرب ثابت', 'ابدأ دايما بتحديد النوع: طردي ولا عكسي'] };
PAGES.revise = function (tid) {
  const t = teacherById(tid); const sub = mySub(tid);
  if (!t || !sub || sub.status !== 'active') { app.innerHTML = '<a class="back" href="#/">←</a><div class="card">المراجعة للمشتركين.</div>'; return; }
  const bank = getBank(t); const order = topicBars(tid).map(r => r.k);
  const qs = bank.slice().sort((a, b) => { const ia = order.indexOf(a.topic), ib = order.indexOf(b.topic); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); }).slice(0, 6);
  app.innerHTML = `<a class="back" href="#/teacher/${tid}">← ${esc(t.name)}</a><h2>مراجعة ليلة الامتحان ${simBadge('تجريبي')}</h2>
    <p class="muted">ملخص نقاط كل درس + أسئلة متوقعة مرتبة من أضعف موضوع عندك. الملخصات جاهزة من المعلم (مش مولّدة بذكاء اصطناعي).</p>
    <h3 class="section-title">ملخص الدروس</h3>
    ${t.lessons.map(l => `<div class="card"><b>${esc(l.title)}</b><ul>${(SUMMARY[l.id] || ['راجع الفيديو وسجّل أهم 3 نقاط']).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
    <h3 class="section-title">أسئلة متوقعة (اضغط لإظهار الإجابة)</h3>
    ${qs.map((q, i) => `<div class="card rv" onclick="this.classList.toggle('open')"><b>${i + 1}. ${esc(q.q)}</b> <small class="muted">${esc(q.topic)}</small>
      <div class="ans">الإجابة: <b class="hl">${esc(q.options[q.correct])}</b></div></div>`).join('')}`;
};

/* ---- 6: teacher page branding ---- */
function getTB(tid) { return J('ostadi_tbrand_' + tid, null); }
const _rt2 = renderTeacher;
renderTeacher = function (id) {
  _rt2(id);
  const b = getTB(id); const head = document.querySelector('.teacher-head'); if (!b || !head) return;
  head.style.borderColor = b.color; head.style.boxShadow = '0 0 0 1px ' + b.color + '55, 0 10px 40px ' + b.color + '22';
  const av = head.querySelector('.avatar'); if (av) av.style.background = b.color;
  head.querySelector('h2').insertAdjacentHTML('afterend', `<div class="tagline" style="color:${b.color}">${esc(b.tag)}</div><div class="muted" dir="ltr" style="text-align:right">${esc(b.slug)} <span class="sim-badge">رابط شكلي</span></div>`);
};
DASH.push(function dashBrand(t) {
  const b = getTB(t.id) || { color: t.color, tag: '', slug: 'qimmaty.app/' + t.id };
  const cols = ['#B6F23A', '#22D3EE', '#F59E0B', '#F472B6', '#A78BFA', '#34D399'];
  return `<div class="card"><h3>هوية صفحتي ${simBadge('تجريبي')}</h3>
    <div class="field"><label>شعار قصير تحت اسمك</label><input id="tb-tag" value="${esc(b.tag)}" placeholder="مثال: الرياضيات بقت أسهل"></div>
    <div class="field"><label>لون الصفحة</label><div class="methods">${cols.map(c => `<button class="meth ${c === b.color ? 'on' : ''}" style="color:${c};border-color:${c}" onclick="document.getElementById('tb-col').value='${c}';document.querySelectorAll('.tbc').forEach(x=>x.classList.remove('on'));this.classList.add('on')">●</button>`).join('').replace(/class="meth/g, 'class="tbc meth')}</div><input type="hidden" id="tb-col" value="${b.color}"></div>
    <div class="field"><label>رابط صفحتك (شكلي)</label><input id="tb-slug" dir="ltr" value="${esc(b.slug)}"></div>
    <button class="btn sm" onclick="saveTB('${t.id}')">حفظ ومعاينة</button> <a class="btn sm ghost" href="#/teacher/${t.id}">افتح صفحتي</a>
    <p class="muted">الرابط ده شكلي للعرض. الدومين الحقيقي بيتطلب شراء دومين وربطه (محتاج موافقتك).</p></div>`;
});
function saveTB(tid) { S('ostadi_tbrand_' + tid, { tag: document.getElementById('tb-tag').value, color: document.getElementById('tb-col').value, slug: document.getElementById('tb-slug').value }); toast('اتحفظت هوية الصفحة'); }

/* ---- 7: teacher join + 7-day free trial ---- */
PAGES.join = function () {
  app.innerHTML = `<div class="card" style="max-width:480px;margin:20px auto"><h2>انضم كمعلم ${simBadge('تجريبي')}</h2>
    <p><b class="hl">7 أيام تجربة مجانية بدون عمولة</b>، وبعدها 15% على الاشتراكات الفعلية فقط. مفيش رسوم ثابتة.</p>
    <div class="field"><label>اسمك</label><input id="j-n" placeholder="أ/ ..."></div>
    <div class="field"><label>المادة</label><input id="j-s" placeholder="مثال: الكيمياء"></div>
    <div class="field"><label>المرحلة</label><select id="j-st"><option>ابتدائي</option><option>إعدادي</option><option>ثانوي</option></select></div>
    <div class="field"><label>سعر الاشتراك الشهري (ج.م)</label><input id="j-p" type="number" value="60"></div>
    <button class="btn" onclick="joinTeacher()">ابدأ التجربة المجانية</button>
    <p class="muted">محاكاة: الحساب بيتحفظ على المتصفح ده بس. مفيش تسجيل حقيقي.</p></div>`;
};
function joinTeacher() {
  const n = document.getElementById('j-n').value.trim(), s = document.getElementById('j-s').value.trim(); if (!n || !s) { toast('اكتب الاسم والمادة'); return; }
  const id = 't' + Date.now(); const ts = getTeachers();
  ts.push({ id, name: n.startsWith('أ/') ? n : 'أ/ ' + n, subject: s, stage: document.getElementById('j-st').value, price: +document.getElementById('j-p').value || 60, students: 0, rating: 5, ratings: 0, bio: 'معلم جديد على قِمّتي.', color: '#22D3EE', lessons: [], books: [] });
  saveTeachers(ts); S('ostadi_trial_' + id, { start: Date.now() }); setTeacherSession(id); location.hash = '#/dashboard';
}
function trialLeft(tid) { const tr = J('ostadi_trial_' + tid, null); if (!tr) return null; return Math.max(0, 7 - Math.floor((Date.now() - tr.start) / 864e5)); }
const _rd1 = renderDashboard;
renderDashboard = function () {
  _rd1();
  const tid = getTeacherSession(); const left = tid && trialLeft(tid); if (left === null || left === undefined || !tid) return;
  const st = document.querySelectorAll('.stats .stat'); const g = parseInt(st[1] ? st[1].querySelector('.num').textContent : 0) || 0;
  if (left > 0 && st.length >= 4) { st[2].querySelector('.num').textContent = '0 ج.م'; st[2].querySelector('.lbl').textContent = 'عمولة المنصة (0% خلال التجربة)'; st[3].querySelector('.num').textContent = g + ' ج.م'; }
  app.insertAdjacentHTML('afterbegin', `<div class="trial ${left ? '' : 'end'}">${left ? `<b>التجربة المجانية: باقي ${left} أيام</b> بدون أي عمولة. بعدها 15% على الاشتراكات فقط.` : '<b>انتهت التجربة المجانية.</b> العمولة الآن 15% على الاشتراكات فقط.'}
    <button class="btn sm ghost" onclick="skipTrial('${tid}')">محاكاة: تخطي أيام التجربة</button> ${simBadge('محاكاة')}</div>`);
};
function skipTrial(tid) { S('ostadi_trial_' + tid, { start: Date.now() - 8 * 864e5 }); renderDashboard(); }
