/* f5.js: back buttons everywhere, empty states, iOS video attributes */
const _sp0 = startPayment;
startPayment = function () {
  _sp0();
  const m = document.querySelector('.modal-bg .modal'); if (!m) return;
  const tid = _order.tid;
  m.insertAdjacentHTML('afterbegin', `<button class="xbtn" aria-label="إغلاق" onclick="this.closest('.modal-bg').remove()">×</button><a class="lnk" href="javascript:void 0" onclick="backToPkg('${tid}')" style="display:inline-block;margin-bottom:8px">← رجوع لاختيار الباقة</a>`);
};
function backToPkg(tid) { const keep = window._payFor; document.querySelector('.modal-bg').remove(); window._payFor = keep; openSubscribe(tid); }
/* subscribe modal: add close x */
const _os0 = openSubscribe;
openSubscribe = function (tid) { _os0(tid); const m = document.querySelector('.modal-bg .modal'); if (m) m.insertAdjacentHTML('afterbegin', `<button class="xbtn" aria-label="إغلاق" onclick="window._payFor=null;this.closest('.modal-bg').remove()">×</button>`); };
/* close modals with Escape / click outside */
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = document.querySelector('.modal-bg'); if (b) b.remove(); } });
document.addEventListener('click', e => { if (e.target.classList && e.target.classList.contains('modal-bg')) e.target.remove(); });
/* every inner page gets a back link */
function ensureBack() {
  const h = location.hash || '#/'; if (h === '#/' || h === '') return;
  if (app.querySelector('.back') || app.querySelector('.back-top')) return;
  const parentPages = { '#/parent': '#/', '#/student': '#/', '#/dashboard': '#/', '#/how': '#/', '#/join': '#/' };
  const key = '#/' + h.split('/')[1];
  app.insertAdjacentHTML('afterbegin', `<a class="back back-top" href="${parentPages[key] || '#/'}">← ${parentPages[key] ? 'الرئيسية' : 'رجوع'}</a>`);
}
new MutationObserver(() => { ensureBack(); app.querySelectorAll('video:not([playsinline])').forEach(v => v.setAttribute('playsinline', '')); }).observe(app, { childList: true });
/* empty-state for brand new teachers (no fake numbers) */
const _dr0 = dashReports;
dashReports = function (t) { return getSubs().some(s => s.teacherId === t.id) ? _dr0(t) : '<div class="card empty">التقارير والرسوم البيانية هتظهر أول ما يشترك أول طلاب معاك.</div>'; };

/* ---- front-end video protection (deterrence only, see report for limits) ---- */
const _rl5 = renderLesson;
renderLesson = function (arg) {
  _rl5(arg);
  const w = document.querySelector('.player-wrap'); if (!w) return;
  const phone = getStudentSession() || 'زائر'; const s = getSubs().find(x => x.phone === phone); const tag = (s ? s.studentName + ' - ' : '') + phone;
  const old = w.querySelector('.watermark'); if (old) old.remove();
  w.insertAdjacentHTML('beforeend', '<div class="wm-tile" aria-hidden="true">' + Array(12).fill('<span>' + esc(tag) + '</span>').join('') + '</div><div class="wm-move" aria-hidden="true">' + esc(getBrand()) + ' - ' + esc(tag) + '</div>');
  const mv = w.querySelector('.wm-move'); const spots = [[6, 8], [55, 10], [8, 70], [52, 66], [30, 40]]; let i = 0;
  const tm = setInterval(() => { if (!document.body.contains(w)) { clearInterval(tm); return; } const p = spots[i++ % spots.length]; mv.style.left = p[0] + '%'; mv.style.top = p[1] + '%'; }, 5000);
  const v = w.querySelector('video'); if (v) { v.setAttribute('controlsList', 'nodownload noplaybackrate'); v.setAttribute('disableRemotePlayback', ''); v.addEventListener('contextmenu', e => e.preventDefault()); v.addEventListener('dragstart', e => e.preventDefault()); }
  document.addEventListener('visibilitychange', function f() { if (!document.body.contains(w)) { document.removeEventListener('visibilitychange', f); return; } if (document.hidden && v) v.pause(); });
};
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['s', 'u', 'p'].includes(e.key.toLowerCase()) && location.hash.startsWith('#/lesson')) e.preventDefault(); });
