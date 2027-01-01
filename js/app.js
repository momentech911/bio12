{
const FIG = window.FIG, $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = s => esc(s).replace(/\{([^}]+)\}/g, '<bdi lang="en" dir="ltr">$1</bdi>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const LV = { 1: ['سهل', 'تذكّر المصطلحات والحقائق'], 2: ['متوسط', 'افهم وقارن وسمِّ الرسوم'], 3: ['صعب', 'طبّق وحلّل وفسّر'] };
// The open unit. setUnit fills these from its content file.
let U, byId, openById;
const Q = id => byId[id] || openById[id];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = n => [...Array(n).keys()];

/* saved progress: kept in this browser only, separately for each unit under bio12-u1, bio12-u2... */
const KEY = () => 'bio12-u' + U.id, LAST = 'bio12-unit';
const fresh = () => ({ best: {}, seen: {}, known: {}, mock: null, quiz: null, scope: 0, noteLs: 1, part: {}, quick: {}, path: {}, wr: {}, deck: 0, rev: {}, ex: 0 });
let S;
// Spaced review: rev[id] = { n: correct answers so far, due: day number }. A wrong answer is due today.
// A correct answer on or after the due day moves it on by GAP days, and after the last one it leaves the list.
const GAP = [1, 3], today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5); };
const review = (id, ok, s = S) => { const r = s.rev[id], t = today(); if (!ok) s.rev[id] = { n: 0, due: t }; else if (r && r.due <= t) { if (r.n < GAP.length) s.rev[id] = { n: r.n + 1, due: t + GAP[r.n] }; else delete s.rev[id]; } };
// A wrong answer saved by a version without spaced review is due today.
const withRev = s => { if (s?.seen && !s.rev) s.rev = Object.fromEntries(Object.keys(s.seen).filter(i => s.seen[i] === 0).map(i => [i, { n: 0, due: today() }])); return s; };
const valid = s => { if (s?.quiz && !s.quiz.items?.every(i => Q(i.id))) s.quiz = null; s?.quiz?.items.forEach(i => { if (Q(i.id).k === 'open' && typeof i.ans === 'string') i.ans = [i.ans]; }); if (s?.deck === 3) s.deck = 0; return withRev(s); };
const save = () => { try { localStorage.setItem(KEY(), JSON.stringify(S)); } catch {} };
// The comprehensive exam works as a unit with id 0, made of copies of every unit's questions and notes.
// Question ids are unique across units. Lesson, topic and note ids are not, so each copy carries its unit: lesson 1 of Unit 2 is 21, its note rbc is 2-rbc.
const live = () => window.UNITS.filter(u => !u.soon);
const ALL = (() => {
  const A = { id: 0, final: true, title: 'الاختبار الشامل', hero: { start: 0 }, lessons: [], topics: {}, notes: [], qs: [], written: [], cards: [], exam: { likely: [] } };
  for (const u of live()) {
    const q = x => ({ ...x, u: u.id, t: `${u.id}-${x.t}`, ...(x.ls && { ls: u.id * 10 + x.ls }), ...(x.at && { at: `${u.id}-${x.at}` }) });
    A.lessons.push(...u.lessons.map(l => ({ ...l, id: u.id * 10 + l.id }))); for (const t in u.topics) A.topics[`${u.id}-${t}`] = u.topics[t];
    A.notes.push(...u.notes.map(n => ({ ...n, id: `${u.id}-${n.id}`, u: u.id, ls: u.id * 10 + n.ls, tp: n.tp.map(t => `${u.id}-${t}`) }))); A.qs.push(...u.qs.map(q)); A.written.push(...u.written.map(q));
  }
  return A;
})();
const stored = id => { try { return JSON.parse(localStorage.getItem('bio12-u' + id) || '{}') || {}; } catch { return {}; } };
const lastUnit = () => { try { return +localStorage.getItem(LAST) || 1; } catch { return 1; } };
const setUnit = id => {
  U = id === 0 ? ALL : window.UNITS.find(u => u.id === id && !u.soon) || window.UNITS[0];
  byId = Object.fromEntries(U.qs.map(q => [q.id, q]));
  openById = Object.fromEntries([...U.written, ...U.exam.likely.map(q => ({ ...q, ps: [['', q.a]] }))].map(q => [q.id, { ...q, k: 'open', a: q.ps.flatMap(p => p[1]) }]));
  S = fresh(); try { Object.assign(S, valid(JSON.parse(localStorage.getItem(KEY()) || '{}'))); } catch {}
  if (!U.final) try { localStorage.setItem(LAST, U.id); } catch {}
  queue = null; flip = false; browse = false; pending = null; quitArm = 0; resetArm = false; box = null; stepAt = {}; sim = U.hero.start;
  document.title = `أحياء 12: ${U.title}`;
};

const starSvg = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z"/></svg>`;
const nStars = p => p >= 90 ? 3 : p >= 70 ? 2 : p >= 50 ? 1 : 0;
const stars = p => { const n = nStars(p ?? 0); return `<span class="stars" role="img" aria-label="${n} من 3 نجوم">${range(3).map(i => starSvg(i < n)).join('')}</span>`; };
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const partsOf = ls => U.notes.filter(n => n.ls === ls), partDone = n => !!S.path['n-' + n.id];
const deckOf = d => U.cards.map((c, i) => i).filter(i => !d || U.cards[i][3] === d);
const wrongIds = () => Object.keys(S.rev).filter(i => byId[i] && S.rev[i].due <= today()), laterIds = () => Object.keys(S.rev).filter(i => byId[i] && S.rev[i].due > today());
const PASS = 70;
const bar = (name, v, label, cls = '') => `<div class="bar ${cls}"><div><span>${name}</span><span class="mut">${label}</span></div><span class="track"><i style="width:${v}%"></i></span></div>`;

/* navigation */
const TABS = [['home', 'الرئيسية', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'], ['notes', 'الملخص', 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h6'], ['cards', 'البطاقات', 'M4 8h12v12H4zM8 8V4h12v12h-4'], ['quiz', 'تدريب', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l2.8 2.8L16 9.5'], ['exam', 'الاختبار النهائي', 'M6 3h9l4 4v14H6zM9.5 12h5M9.5 16h5']];
const route = () => { const h = location.hash.slice(1); return ['sheet', 'book', 'final'].includes(h) || TABS.some(t => t[0] === h) ? h : 'home'; };
// #final shows the comprehensive exam, and every other page shows a real unit.
const sync = () => { if ((route() === 'final') !== !!U.final) setUnit(route() === 'final' ? 0 : lastUnit()); };
const go = h => { if (route() === h) render(true); else location.hash = h; };

/* ---------- home ---------- */
const scopeSeg = () => `<div class="seg" role="group" aria-label="اختر الدرس">${[[0, 'الوحدة كاملة'], ...U.lessons.map(l => [l.id, 'الدرس ' + l.no])].map(([v, t]) => `<button data-a="scope" data-v="${v}" aria-pressed="${S.scope === v}">${t}</button>`).join('')}</div>`;
const pool = (lv, ls) => U.qs.filter(q => q.lv === lv && (!ls || q.ls === ls));
const levels = () => `<div class="levels">${[1, 2, 3].map(lv => { const b = S.best[lv + '-' + S.scope], n = Math.min(10, pool(lv, S.scope).length); return `<button class="level" data-a="start" data-v="${lv}"><b>${LV[lv][0]}</b><span class="mut">${LV[lv][1]}</span>${stars(b)}<span class="go">${n} أسئلة${b != null ? `، أفضل نتيجة ${b}%` : ''}</span></button>`; }).join('')}</div>`;
/* ---------- guided path ---------- */
const best = p => `أفضل نتيجة ${p}%${p < PASS ? `، وتحتاج إلى ${PASS}%` : ''}`;
const steps = () => [
  ...U.lessons.flatMap(l => {
    const ps = partsOf(l.id), read = ps.filter(partDone).length, d = deckOf(l.id), kn = d.filter(i => S.known[i]).length, sc = S.path['q' + l.id];
    return [
      { id: 'n' + l.id, g: `الدرس ${l.no}: ${l.title}`, t: 'اقرأ الملخص', name: `ملخص الدرس ${l.no}`, s: `${read} من ${ps.length} أجزاء`, done: read === ps.length },
      { id: 'c' + l.id, t: 'احفظ المصطلحات', name: `بطاقات الدرس ${l.no}`, s: `${kn} من ${d.length} مصطلحًا`, done: kn === d.length },
      { id: 'q' + l.id, t: 'اختبار الدرس', name: `اختبار الدرس ${l.no}`, s: sc != null ? best(sc) : `8 أسئلة، وتكتمل الخطوة بنتيجة ${PASS}%`, done: sc >= PASS }];
  }),
  { id: 'q0', g: 'مراجعة الوحدة كاملة', t: 'اختبار الوحدة', name: 'اختبار الوحدة', s: S.path.q0 != null ? best(S.path.q0) : `15 سؤالًا، وتكتمل الخطوة بنتيجة ${PASS}%`, done: S.path.q0 >= PASS },
  { id: 'x', t: 'تدريب الاختبار النهائي', name: 'تدريب الاختبار النهائي', s: S.mock != null ? `آخر نتيجة تجريبية ${S.mock}%` : 'أسئلة مقالية واختبار تجريبي', done: S.mock != null }];
const nextStep = () => steps().find(x => !x.done);
const pathQuiz = ls => { const w = q => S.seen[q.id] === 0 ? 1 : S.seen[q.id] === 1 ? 2 : 0, take = (lv, n) => shuffle(pool(lv, ls)).sort((a, b) => w(a) - w(b)).slice(0, n).map(q => q.id); begin('path', ls ? [...take(1, 3), ...take(2, 3), ...take(3, 2)] : [...take(1, 5), ...take(2, 5), ...take(3, 5)], { step: 'q' + ls, scope: ls }); };
const openStep = id => {
  const k = id[0], n = +id[1];
  if (k === 'n') { S.noteLs = n; const i = partsOf(n).findIndex(x => !partDone(x)); S.part[n] = i < 0 ? 0 : i; save(); go('notes'); }
  else if (k === 'c') { S.deck = n; queue = null; save(); go('cards'); }
  else if (k === 'q') { const z = S.quiz; z && !z.done && z.step === id ? go('quiz') : pathQuiz(n); }
  else go('exam');
};
let sim = 0;
const simBox = () => `<div class="sim"><div id="simfig">${FIG[U.hero.fig](sim)}</div><label class="slide" for="simr" dir="${U.hero.dir || 'rtl'}"><span>${U.hero.ends[0]}</span><input id="simr" type="range" min="0" max="100" value="${sim * 100}" aria-label="${U.hero.label}"><span>${U.hero.ends[1]}</span></label><p class="sm mut" style="margin:0">${U.hero.tip}</p></div>`;
const unitSeg = () => `<div class="seg" role="group" aria-label="اختر الوحدة">${live().map(u => `<button data-a="unit" data-v="${u.id}" aria-pressed="${u === U}">الوحدة ${u.id}</button>`).join('')}</div>`;
const finalNote = () => { const s = stored(0); return s.quiz && !s.quiz.done ? 'لم يكتمل' : s.mock != null ? `آخر نتيجة ${s.mock}%` : ''; };
const home = () => {
  const done = Object.keys(S.seen).filter(i => byId[i]).length, nx = nextStep(), open = S.quiz && !S.quiz.done, all = steps(), nd = all.filter(x => x.done).length;
  const topics = Object.entries(U.topics).map(([k, n]) => { const qs = U.qs.filter(q => q.t === k), r = qs.filter(q => S.seen[q.id] === 1).length; return bar(n, pct(r, qs.length), `${r} من ${qs.length}`); }).join('');
  return `<div class="hero"><div class="wrap"><div>${unitSeg()}<h1>${U.title}</h1><p>${nd ? (nx ? `أنهيت ${nd} من ${all.length} خطوات. الخطوة التالية: ${nx.name}.` : 'أنهيت كل الخطوات. واصل التدريب لترفع نتيجتك.') : 'اتبع الخطوات بالترتيب: اقرأ، ثم احفظ المصطلحات، ثم اختبر نفسك.'}</p>
  <div class="row" style="margin-top:20px">${open ? '<button class="btn" data-a="go" data-v="quiz">أكمل اختبارك</button>' : nx ? `<button class="btn" data-a="open" data-v="${nx.id}">${nd ? 'تابع' : 'ابدأ'}: ${nx.name}</button>` : '<button class="btn" data-a="mock">اختبار تجريبي جديد</button>'}<button class="btn alt" data-a="go" data-v="quiz2">تدرّب بالمستويات</button></div></div>
  ${simBox()}</div></div>
  <div class="wrap narrow"><section><h2>خطوات دراسة الوحدة</h2><p class="mut">هذا هو الترتيب المقترح، ويمكنك فتح أي خطوة في أي وقت.</p><div class="path">${all.map(x => `${x.g ? `<h3>${x.g}</h3>` : ''}<button class="step ${x.done ? 'done' : ''} ${x === nx || x.id === nx?.id ? 'next' : ''}" data-a="open" data-v="${x.id}"><i aria-hidden="true">${x.done ? '✓' : ''}</i><span><b>${x.t}</b><em>${x.s}</em></span>${x.done ? '<span class="ok sm">تمّت</span>' : x.id === nx?.id ? '<span class="now">التالية</span>' : ''}</button>`).join('')}</div></section></div>
  <div class="band"><div class="wrap"><section><h2>إتقانك للمواضيع</h2><p class="mut">${done ? `أجبت عن ${done} من ${U.qs.length} سؤالًا.` : 'ابدأ أول خطوة لترى تقدّمك هنا.'} يُحفظ تقدّمك على هذا الجهاز فقط.</p><div class="bars">${topics}</div>
  ${done || nd ? `<div class="row" style="margin-top:22px">${wrongIds().length ? `<button class="btn" data-a="mistakes">راجع أخطاءك (${wrongIds().length})</button>` : ''}<button class="btn alt" data-a="reset">امسح تقدّمي في هذه الوحدة</button></div>` : ''}</section></div></div>
  <div class="wrap"><section><h2>وحدات الكتاب</h2><div class="units" style="margin-top:14px">${window.UNITS.map(u => u.soon ? `<div class="unit soon"><b>${u.id}</b><span>${u.title}<br><em><bdi>${u.en}</bdi></em></span><em>قريبًا</em></div>` : `<button class="unit" data-a="unit" data-v="${u.id}" ${u === U ? 'aria-current="true"' : ''}><b>${u.id}</b><span>${u.title}<br><em><bdi>${u.en}</bdi></em></span><em>${u === U ? 'تدرسها الآن' : 'افتح الوحدة'}</em></button>`).join('')}<button class="unit" data-a="go" data-v="final"><b aria-hidden="true">✓</b><span>الاختبار الشامل<br><em>أسئلة من الوحدات كلها معًا</em></span><em>${finalNote() || 'ابدأ'}</em></button></div></section></div>`;
};

/* ---------- notes ---------- */
let armUp = true, stepAt = {};
// A figure shown one step at a time. FIG.STEPS[name] lists its steps as [title, text].
const stepFig = k => { const st = FIG.STEPS[k], n = st.length, i = stepAt[k] || 0; return `<div class="stepper" data-k="${k}">${FIG[k](i)}<div class="dots">${range(n).map(x => `<button data-a="step" data-v="${x}" aria-pressed="${x === i}" aria-label="الخطوة ${x + 1}">${x + 1}</button>`).join('')}</div><div class="cap" aria-live="polite"><h3>${f(st[i][0])}</h3><p>${f(st[i][1])}</p></div><div class="foot"><button class="btn alt" data-a="step" data-v="${i - 1}" ${i ? '' : 'disabled'}>السابق</button><button class="btn" data-a="step" data-v="${(i + 1) % n}">${i < n - 1 ? 'التالي' : 'من البداية'}</button></div></div>`; };
const armFig = () => `<div id="arm">${FIG.arm(armUp ? 1 : 0)}<div class="row" style="justify-content:center"><button class="btn alt" data-a="arm">${armUp ? 'اخفض الذراع' : 'ارفع الذراع'}</button></div></div>`;
const figure = k => `<div class="fig">${FIG.STEPS[k] ? stepFig(k) : k === 'arm' ? armFig() : k === U.hero.fig ? simBox() : FIG[k]()}</div>`;
const table = (h, rows) => { const stack = h.some(x => x === '') ? '' : 'stack'; return `<div class="scroll" tabindex="0"><table class="${stack}"><thead><tr>${h.map(x => x ? `<th scope="col">${f(x)}</th>` : '<td></td>').join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(h[i].replace(/[{}]/g, ''))}">${f(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
const block = ([k, a, b], fx) => k === 'p' ? `<p>${f(a)}</p>` : k === 'key' ? `<div class="key">${f(a)}</div>` : k === 'fig' ? (fx?.call ? fx : figure)(a) : k === 'table' ? table(a, b) : k === 'steps' ? `<ol class="steps">${a.map(x => `<li>${f(x)}</li>`).join('')}</ol>` : `<ul>${a.map(x => `<li>${f(x)}</li>`).join('')}</ul>`;
const partAt = () => { const ps = partsOf(S.noteLs), i = Math.min(S.part[S.noteLs] || 0, ps.length - 1); return [ps, i, ps[i]]; };
const quickItems = n => S.quick[n.id] ||= n.qz.map(mk);
const quickQ = (it, k) => { const q = Q(it.id), lock = it.ok !== null; return `<div class="quick" data-q="${it.id}"><h3>${k + 1}. ${f(q.q)}</h3>${body(q, it, lock)}${lock ? feedback(q, it, false) : `<button class="btn alt" data-a="check" ${full(q, it) ? '' : 'disabled'}>تحقّق</button>`}</div>`; };
const notes = () => {
  const L = U.lessons.find(l => l.id === S.noteLs), [ps, i, n] = partAt(), items = quickItems(n), last = i === ps.length - 1, ready = items.every(x => x.ok !== null);
  return `<div class="wrap narrow"><div class="head"><p class="mut" style="margin:0">${L.title} <bdi lang="en">${L.en}</bdi></p>
  <div class="seg" role="group" aria-label="اختر الدرس">${U.lessons.map(l => `<button data-a="lesson" data-v="${l.id}" aria-pressed="${l.id === L.id}">الدرس ${l.no}</button>`).join('')}</div>
  <label class="parts"><span>الجزء ${i + 1} من ${ps.length}</span><select id="part">${ps.map((x, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${partDone(x) ? '✓ ' : ''}${j + 1}. ${x.t}</option>`).join('')}</select></label><span class="track"><i style="width:${pct(ps.filter(partDone).length, ps.length)}%"></i></span></div>
  <article class="note"><div class="pg">${pages(n.p)} في الكتاب ${n.extra ? '<span class="tag">إثرائي</span>' : ''}</div><h1 id="qh" tabindex="-1">${n.t}</h1>${n.body.map(block).join('')}</article>
  <section style="padding-top:26px"><h2>تأكّد من فهمك</h2>${items.map(quickQ).join('')}
  <div class="foot" style="margin-top:26px"><button class="btn alt" data-a="part" data-v="${i - 1}" ${i ? '' : 'disabled'}>السابق</button>${last ? `<button class="btn" data-a="open" data-v="c${L.id}">${ready ? '' : 'تخطَّ إلى '}بطاقات الدرس</button>` : `<button class="btn" data-a="part" data-v="${i + 1}">${ready ? 'الجزء التالي' : 'تخطَّ الأسئلة'}</button>`}</div></section></div>`;
};

/* ---------- quiz engine ---------- */
const nOpts = q => q.k === 'match' || q.k === 'label' || Array.isArray(q.o) ? q.o.length : 0;
const mk = id => { const q = Q(id); let ord = nOpts(q) ? shuffle(range(nOpts(q))) : []; if (q.k === 'order' && ord.every((x, i) => x === i)) ord.reverse(); return { id, ord, ans: null, ok: null, act: 0 }; };
// An unfinished quiz with answers in it is never replaced without asking.
let browse = false, pending = null;
const busy = () => { const z = S.quiz; return !!z && !z.done && (z.mode === 'mock' || z.i > 0 || z.items.some(i => i.ok !== null || i.shown || (Array.isArray(i.ans) ? i.ans.some(Boolean) || i.ans.length && Q(i.id).k !== 'open' : i.ans !== null))); };
const QNAME = z => U.final ? 'الاختبار الشامل' : z.mode === 'mock' ? 'اختبار تجريبي' : z.mode === 'path' ? (z.scope ? `اختبار الدرس ${U.lessons.find(l => l.id === z.scope).no}` : 'اختبار الوحدة') : z.mode === 'level' ? `تدريب، المستوى ${LV[z.lv][0]}` : z.mode === 'written' ? 'أسئلة مقالية' : 'مراجعة الأخطاء';
const openText = () => { const z = S.quiz; return `${QNAME(z)}، وصلت إلى السؤال ${z.i + 1} من ${z.items.length}`; };
const ask = go => { pending = go; const d = $('#ask'); $('#askt').textContent = openText() + '. إذا بدأت اختبارًا جديدًا فستُمسح إجاباتك فيه.' + (S.quiz.mode === 'mock' ? ' وقت الاختبار التجريبي مستمر.' : ''); d.showModal(); };
const begin = (mode, ids, extra = {}) => { if (busy()) return ask(() => { S.quiz = null; begin(mode, ids, extra); }); browse = false; if (mode === 'mock') extra.ends = Date.now() + (U.final ? FMIN : MIN) * 60000; S.quiz = { mode, i: 0, items: ids.map(mk), done: false, ...extra }; save(); go(U.final ? 'final' : 'quiz'); };
const start = lv => { const w = q => S.seen[q.id] === 0 ? 1 : S.seen[q.id] === 1 ? 2 : 0; const ids = shuffle(pool(lv, S.scope)).sort((a, b) => w(a) - w(b)).slice(0, 10).map(q => q.id); begin('level', shuffle(ids), { lv, scope: S.scope }); };
// The mock follows the collected practice exams: diagrams in many questions, and written questions in several parts.
// pick chooses from one unit: w lists the written groups, and plan lists [level, questions, how many with a diagram]. No diagram comes twice.
const pick = (u, wr, plan) => {
  const has = new Set(), key = q => q.fig?.replace('2', ''), out = [], w = wr.map(g => { const q = shuffle(u.written).find(q => g.includes(q.g) && !has.has(key(q))); if (q.fig) has.add(key(q)); return q; });
  const must = u.exam.must; // a topic that every mock includes
  if (must && !w.some(q => q.t === must)) { const q = shuffle(u.qs.filter(q => q.t === must && q.lv === 2))[0]; out.push(q); if (q.fig) has.add(key(q)); }
  for (const [lv, n, nf] of plan) {
    const count = () => out.filter(x => x.lv === lv).length, all = shuffle(u.qs.filter(q => q.lv === lv));
    const add = (list, max) => { for (const q of list) { if (count() >= max) break; if (q.x || out.includes(q) || has.has(key(q))) continue; out.push(q); if (q.fig) has.add(key(q)); } };
    add(all.filter(q => q.fig), Math.min(n, nf + count())); add(all.filter(q => !q.fig), n);
  }
  return [out, w];
};
const mock = () => {
  const sets = U.final ? live().map(u => pick(u, [['fig'], ['why', 'cmp'], ['term']], [[1, 3, 1], [2, 4, 1], [3, 3, 1]])) : [pick(U, [['fig'], ['fig'], ['why', 'cmp'], ['term']], [[1, 5, 2], [2, 6, 2], [3, 5, 2]])];
  begin('mock', [0, 1].flatMap(i => sets.flatMap(s => s[i])).map(q => q.id));
};
const MIN = 45, FMIN = 90, WG = { fig: ['أسئلة على رسم', 'ادرس الشكل ثم أجب عن أجزائه'], why: ['علّل وفسّر', 'اكتب السبب العلمي'], cmp: ['قارن', 'اكتب أوجه الاختلاف'], term: ['المصطلح العلمي', 'اكتب اسم المفهوم'] };
const written = g => { const n = q => S.wr[q.id] ?? -1; begin('written', shuffle(U.written.filter(q => q.g === g)).sort((a, b) => n(a) - n(b)).slice(0, 4).map(q => q.id), { g }); };
const groups = () => `<div class="levels by4">${Object.entries(WG).map(([g, [t, d]]) => { const l = U.written.filter(q => q.g === g), n = l.filter(q => q.id in S.wr).length; return `<button class="level" data-a="written" data-v="${g}"><b>${t}</b><span class="mut">${d}</span><span class="go">تدرّبت على ${n} من ${l.length}</span></button>`; }).join('')}</div>`;
const full = (q, it) => { const a = it.ans; return q.k === 'multi' ? a?.length === q.n : q.k === 'order' ? a?.length === q.o.length : q.k === 'match' || q.k === 'label' ? !!a && Object.keys(a).length === q.o.length : q.k === 'open' ? q.ps.every((_, i) => a?.[i]?.trim()) : a !== null && a !== ''; };
const grade = it => { const q = Q(it.id), a = it.ans; if (q.k === 'open') return null; if (!full(q, it)) return 0; const ok = q.k === 'mcq' ? a === 0 : q.k === 'tf' ? a === q.a : q.k === 'multi' ? a.every(x => x < q.n) : q.k === 'order' ? a.every((x, i) => x === i) : q.o.every((_, i) => a[i] === i); return ok ? 1 : 0; };
const mark = it => { if (Q(it.id).k === 'open') { it.shown = 1; return; } it.ok = grade(it); if (it.ok !== null) { S.seen[it.id] = it.ok; review(it.id, it.ok); } };

const pic = q => q.fig ? `<div class="fig tight">${FIG[q.fig](...(q.fa || [0, true]))}</div>` : '';
const AB = ['أ', 'ب', 'ج', 'د'], ptsOf = it => (it.pts || []).length;
// A written question. Before comparing: a box for each part. After: the student's words next to the model answer.
const openBody = (q, it, lock) => { let k = 0; const one = q.ps.length === 1; return pic(q) + (lock ? '<p class="sm"><b>ضع علامة على كل نقطة ذكرتها في إجابتك.</b></p>' : '') + q.ps.map(([p, pts], i) => `<div class="sec">${p ? `<h3 id="p${i}">${one ? '' : AB[i] + '. '}${f(p)}</h3>` : ''}${lock ? `<p class="mut sm">إجابتك:</p><blockquote>${esc(it.ans?.[i] || 'لم تكتب إجابة.')}</blockquote><p class="mut sm">الإجابة النموذجية:</p>${pts.map(x => { const n = k++; return `<label class="tick"><input type="checkbox" data-t="${it.id}" data-i="${n}" ${it.pts?.includes(n) ? 'checked' : ''}><span>${f(x)}</span></label>`; }).join('')}` : `<textarea data-p="${i}" ${p ? `aria-labelledby="p${i}"` : 'aria-label="إجابتك"'}>${esc(it.ans?.[i] || '')}</textarea>`}</div>`).join(''); };

// After an answer: verdict, the correct answer, a button for the explanation, then the lesson and pages.
const join = a => a.length < 2 ? a + '' : a.slice(0, -1).join(' و') + ' و' + a.at(-1);
const pages = p => { p = [].concat(p); return `${p.length === 1 ? 'صفحة' : p.length === 2 ? 'صفحتا' : 'الصفحات'} ${join(p)}`; };
// A question links to the note part that teaches its topic, or to the part named in at.
const partFor = q => U.notes.find(n => q.at ? n.id === q.at : n.tp.includes(q.t)), lessonOf = q => U.lessons.find(l => l.id === (q.ls || partFor(q).ls));
const ref = q => { const l = lessonOf(q); return `<p class="ref"><b>المرجع:</b> ${q.u ? `الوحدة ${q.u}، ` : ''}الدرس ${l.no} (${l.title})، ${pages(q.p)} في كتاب الطالب.${q.add ? ' يذكر الكتاب الموضوع بإيجاز، وبعض التفاصيل من خارجه.' : ''}</p>`; };
const why = (q, link = true) => `<details class="why"><summary>اشرح الإجابة الصحيحة</summary><div><p>${f(q.e)}</p>${link ? `<button class="btn alt" data-a="topart" data-v="${partFor(q).id}">اقرأ هذا الجزء في الملخص</button>` : ''}</div></details>`;
const correct = (q, ok) => {
  if (q.k === 'mcq') return `<p class="ans"><b>الإجابة الصحيحة:</b> ${f(q.o[0])}</p>`;
  if (q.k === 'tf') return `<p class="ans"><b>الإجابة الصحيحة:</b> العبارة ${q.a ? 'صحيحة' : 'خاطئة'}</p>`;
  if (q.k === 'multi') return `<div class="ans"><b>الإجابات الصحيحة:</b><ul>${q.o.slice(0, q.n).map(x => `<li>${f(x)}</li>`).join('')}</ul></div>`;
  if (ok) return '';
  return q.k === 'order' ? `<div class="ans"><b>الترتيب الصحيح:</b><ol>${q.o.map(x => `<li>${f(x)}</li>`).join('')}</ol></div>` : `<div class="ans"><b>الإجابات الصحيحة:</b><ul>${q.o.map(([l, x]) => `<li>${f(l)}: ${f(x)}</li>`).join('')}</ul></div>`;
};
const feedback = (q, it, link) => `<div class="fb ${it.ok ? 'y' : 'n'}" role="status"><b>${it.ok ? 'إجابة صحيحة' : full(q, it) ? 'إجابة غير صحيحة' : 'لم تُجب عن هذا السؤال كاملًا'}</b>${correct(q, it.ok)}</div>${why(q, link)}${ref(q)}`;

const body = (q, it, lock) => {
  const a = it.ans, dis = lock ? 'disabled' : '';
  if (q.k === 'mcq' || q.k === 'multi' || q.k === 'tf') {
    const m = q.k === 'multi', list = q.k === 'tf' ? [[true, 'صحيحة'], [false, 'خاطئة']] : it.ord.map(i => [i, q.o[i]]);
    return `${pic(q)}<div class="opts">${list.map(([v, t]) => { const sel = m ? a?.includes(v) : a === v, right = q.k === 'tf' ? v === q.a : m ? v < q.n : v === 0, c = lock ? right ? 'right' : sel ? 'wrong' : '' : sel ? 'sel' : ''; return `<button class="opt ${m ? 'multi' : ''} ${c}" data-a="pick" data-v="${v}" aria-pressed="${!!sel}" ${dis}><i aria-hidden="true">${lock ? right ? '✓' : sel ? '✕' : '' : sel ? '✓' : ''}</i><span>${f(t)}${lock && sel && !right ? ' <span class="no">(إجابتك)</span>' : ''}</span></button>`; }).join('')}</div>`;
  }
  if (q.k === 'order') return `<p class="mut sm">${lock ? '' : 'اضغط العناصر بالترتيب. اضغط مرة أخرى للتراجع.'}</p><div class="opts">${(lock ? range(q.o.length) : it.ord).map(i => { const p = a ? a.indexOf(i) : -1, c = lock ? p === i ? 'right' : 'wrong' : p >= 0 ? 'sel' : ''; return `<button class="opt ${c}" data-a="pick" data-v="${i}" ${dis}><i>${lock ? i + 1 : p >= 0 ? p + 1 : ''}</i><span>${f(q.o[i])}${lock && p !== i ? ` <span class="no">${p >= 0 ? `(وضعته ${p + 1})` : '(لم ترتّبه)'}</span>` : ''}</span></button>`; }).join('')}</div>`;
  if (q.k === 'label' && !lock) return `${pic(q)}<p class="mut sm" style="margin:8px 0">اختر رقمًا، ثم اضغط اسم الجزء.</p>
    <div class="nums">${q.o.map(([l], i) => `<button data-a="slot" data-v="${i}" class="${a?.[i] !== undefined ? 'has' : ''}" aria-pressed="${it.act === i}" aria-label="رقم ${l}${a?.[i] !== undefined ? '، ' + esc(q.o[a[i]][1].replace(/[{}]/g, '')) : ''}">${l}</button>`).join('')}</div>
    <div class="pool">${it.ord.map(v => { const at = a ? Object.keys(a).find(k => a[k] === v) : undefined; return `<button class="chip ${at !== undefined ? 'named' : ''}" data-a="chip" data-v="${v}">${at !== undefined ? `<i>${q.o[at][0]}</i>` : ''}${f(q.o[v][1])}</button>`; }).join('')}</div>`;
  if (q.k === 'match' || q.k === 'label') return `${pic(q)}<p class="mut sm">${lock ? '' : 'اختر الخانة، ثم اضغط الإجابة المناسبة.'}</p><div class="opts">${q.o.map(([l, r], i) => { const v = a?.[i], has = v !== undefined, c = lock ? v === i ? 'right' : 'wrong' : (it.act === i ? 'act ' : '') + (has ? 'set' : ''); return `<div class="pair"><span>${q.k === 'label' ? 'رقم ' : ''}${f(l)}</span><button class="slot ${c}" data-a="slot" data-v="${i}" ${dis} aria-label="خانة ${esc(l.replace(/[{}]/g, ''))}">${has ? f(q.o[v][1]) : lock ? 'دون إجابة' : '<span class="mut">اختر</span>'}${lock && v !== i ? `<small>الصحيح: ${f(r)}</small>` : ''}</button></div>`; }).join('')}</div>${lock ? '' : `<div class="pool">${it.ord.map(i => `<button class="chip ${a && Object.values(a).includes(i) ? 'used' : ''}" data-a="chip" data-v="${i}">${f(q.o[i][1])}</button>`).join('')}</div>`}`;
  return openBody(q, it, lock);
};
const setup = () => `<div class="wrap"><div class="head"><h1>تدريب</h1><p class="mut">كل المستويات مفتوحة. اجمع ثلاث نجوم بنتيجة 90% أو أكثر.</p>${busy() ? `<div class="key"><b>لديك اختبار لم يكتمل</b><p>${openText()}.</p><button class="btn" data-a="go" data-v="quiz">أكمل اختبارك</button></div>` : ''}${scopeSeg()}</div>${levels()}
  <section class="two"><div><h2>راجع أخطاءك</h2><p class="mut">${wrongIds().length ? `للمراجعة اليوم: ${wrongIds().length}.` : 'لا توجد أسئلة للمراجعة اليوم.'}${laterIds().length ? ` لأيام لاحقة: ${laterIds().length}.` : ''} بعد أن تصحّح خطأك يعود السؤال إليك بعد يوم، ثم بعد ثلاثة أيام، ليثبت في ذاكرتك.</p><button class="btn alt" data-a="mistakes" ${wrongIds().length ? '' : 'disabled'}>ابدأ المراجعة</button></div>
  <div><h2>اختبار تجريبي</h2><p class="mut">16 سؤالًا قصيرًا و4 أسئلة مقالية في ${MIN} دقيقة، والنتيجة في النهاية.${S.mock != null ? ` آخر نتيجة: ${S.mock}%.` : ''}</p><button class="btn alt" data-a="mock">ابدأ التجريبي</button></div></section>
  <section><h2>أسئلة مقالية</h2><p class="mut">اكتب إجابتك، ثم قارنها بالإجابة النموذجية وصحّحها بنفسك.</p>${groups()}</section></div>`;
const left = () => { const s = Math.max(0, Math.round((S.quiz.ends - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const quiz = () => {
  const z = S.quiz; if (!z || browse && !z.done) return setup(); if (z.done) return results();
  const it = z.items[z.i], q = Q(it.id), isMock = z.mode === 'mock', open = q.k === 'open', lock = !isMock && (it.ok !== null || !!it.shown), last = z.i === z.items.length - 1;
  return `<div class="wrap narrow q"><div class="qtop"><span>${z.i + 1} من ${z.items.length}</span><span class="track"><i style="width:${pct(z.i + (lock ? 1 : 0), z.items.length)}%"></i></span>${isMock ? `<b id="clock" dir="ltr">${left()}</b>` : ''}<button data-a="quit">${quitArm ? 'اضغط لمسح إجاباتك' : 'إنهاء'}</button></div>
  ${q.u ? `<p class="mut sm" style="margin:0 0 6px">الوحدة ${q.u}: ${live().find(u => u.id === q.u).title}</p>` : ''}<h1 id="qh" tabindex="-1">${f(q.q)}</h1>${body(q, it, lock)}
  ${lock ? open ? why(q) + ref(q) : feedback(q, it) : ''}
  ${isMock ? `<div class="foot"><button class="btn alt" data-a="nav" data-v="${z.i - 1}" ${z.i ? '' : 'disabled'}>السابق</button>${last ? `<button class="btn" data-a="submit">${quitArm === 2 ? 'توجد أسئلة ناقصة، سلّم؟' : 'سلّم الاختبار'}</button>` : `<button class="btn" data-a="nav" data-v="${z.i + 1}">التالي</button>`}</div><div class="jump">${z.items.map((x, i) => `<button data-a="nav" data-v="${i}" class="${full(Q(x.id), x) ? 'has' : ''}" ${i === z.i ? 'aria-current="true"' : ''} aria-label="السؤال ${i + 1}">${i + 1}</button>`).join('')}</div>`
    : lock ? `<button class="btn" data-a="next">${last ? 'اعرض النتيجة' : 'السؤال التالي'}</button>` : `<button class="btn" data-a="check" ${open || full(q, it) ? '' : 'disabled'}>${open ? 'قارن بالإجابة النموذجية' : 'تحقّق من الإجابة'}</button>`}</div>`;
};
let quitArm = 0;
const nextBlock = (z, p) => {
  const miss = [...new Set(z.items.filter(i => Q(i.id).k === 'open' ? ptsOf(i) * 2 < Q(i.id).a.length : i.ok === 0).map(i => Q(i.id).t))], parts = U.notes.filter(n => n.tp.some(t => miss.includes(t))), good = p >= 70, nx = U.final ? null : nextStep();
  const main = z.mode === 'level' ? (good && z.lv < 3 ? `<button class="btn" data-a="start" data-v="${z.lv + 1}">انتقل إلى المستوى ${LV[z.lv + 1][0] === 'صعب' ? 'الصعب' : 'المتوسط'}</button>` : good && nx ? `<button class="btn" data-a="open" data-v="${nx.id}">تابع: ${nx.name}</button>` : '')
    : (good || z.mode === 'mistakes') && nx ? `<button class="btn" data-a="open" data-v="${nx.id}">تابع: ${nx.name}</button>` : '';
  const bad = z.items.some(i => i.ok === 0);
  if (U.final) return `<div class="key nextbox"><h2>خطوتك التالية</h2><p>${bad ? 'أضفنا الأسئلة القصيرة التي أخطأت فيها إلى «راجع أخطاءك» في كل وحدة.' : 'لم تخطئ في أي سؤال قصير.'}${parts.length ? ' وهذه أجزاء الملخص التي تحتاج إلى مراجعة:' : ''}</p>${parts.length ? `<div class="row">${parts.slice(0, 8).map(n => `<button class="btn alt" data-a="topart" data-v="${n.id}">الوحدة ${n.u}: ${n.t}</button>`).join('')}</div>` : ''}<div class="row" style="margin-top:14px"><button class="btn" data-a="again">اختبار شامل جديد</button><button class="btn alt" data-a="close">صفحة الاختبار الشامل</button></div></div>`;
  return `<div class="key nextbox"><h2>خطوتك التالية</h2><p>${parts.length ? 'راجع هذه الأجزاء من الملخص، فقد فاتتك نقاط في أسئلتها:' : good ? 'لا توجد أجزاء تحتاج إلى مراجعة.' : 'أعد المحاولة لترفع نتيجتك.'}</p>${z.mode === 'path' && !good ? `<p><b>تكتمل هذه الخطوة عندما تصل إلى ${PASS}%.</b></p>` : ''}${parts.length ? `<div class="row">${parts.slice(0, 4).map(n => `<button class="btn alt" data-a="topart" data-v="${n.id}">${n.t}</button>`).join('')}</div>` : ''}<div class="row" style="margin-top:14px">${main}${bad ? `<button class="btn ${main ? 'alt' : ''}" data-a="mistakes">تدرّب على أخطائك</button>` : ''}<button class="btn ${main || bad ? 'alt' : ''}" data-a="again">أعد الاختبار</button><button class="btn alt" data-a="close">كل المستويات</button></div></div>`;
};
const keep = it => { S.wr[it.id] = pct(ptsOf(it), Q(it.id).a.length); };
const score = z => { let g = 0, t = 0; for (const it of z.items) { const q = Q(it.id); if (q.k === 'open') { t += q.a.length; g += ptsOf(it); } else { t++; g += it.ok || 0; } } return [g, t, pct(g, t)]; };
// Short answers in the comprehensive exam also count in each unit's own progress.
const spread = z => { for (const u of live()) { const s = withRev({ seen: {}, ...stored(u.id) }); for (const it of z.items) if (Q(it.id).u === u.id && it.ok !== null) { s.seen[it.id] = it.ok; review(it.id, it.ok, s); } try { localStorage.setItem('bio12-u' + u.id, JSON.stringify(s)); } catch {} } };
const perUnit = z => live().map(u => { const [g, t, p] = score({ items: z.items.filter(i => Q(i.id).u === u.id) }); return bar(`الوحدة ${u.id}: ${u.title}`, p, `${p}%، ${g} من ${t}`); }).join('');
const finish = () => { const z = S.quiz; if (z.mode === 'mock') z.items.forEach(mark); if (U.final) spread(z); z.done = true; quitArm = 0; const p = score(z)[2]; if (z.mode === 'level') { const k = z.lv + '-' + z.scope; S.best[k] = Math.max(S.best[k] ?? 0, p); } if (z.mode === 'path') S.path[z.step] = Math.max(S.path[z.step] ?? 0, p); if (z.mode === 'mock') S.mock = p; if (z.mode === 'written') z.items.forEach(keep); save(); render(true); };
const results = () => {
  const z = S.quiz, [g, t, p] = score(z), msg = p >= 90 ? 'ممتاز، أتقنت هذا الجزء.' : p >= 70 ? 'جيد جدًّا. راجع ما فاتك لتصل إلى ثلاث نجوم.' : p >= 50 ? 'بداية جيدة. اقرأ الشرح ثم أعد المحاولة.' : 'ارجع إلى الملخص، ثم جرّب مرة أخرى.';
  const item = (it, n) => { const q = Q(it.id); if (q.k === 'open') return `<details ${z.mode === 'mock' ? 'open' : ''}><summary>${n}. ${f(q.q)}</summary><div>${openBody(q, it, true)}${why(q)}${ref(q)}</div></details>`; return `<details ${it.ok ? '' : 'open'}><summary>${n}. ${f(q.q)} <span class="${it.ok ? 'ok">صحيحة' : 'no">خاطئة'}</span></summary><div>${body(q, it, true)}${feedback(q, it)}</div></details>`; };
  return `<div class="wrap narrow"><div class="res"><div id="sc"><div class="big">${p}%</div>${stars(p)}<p>${g} من ${t}</p></div><h1 class="msg">${msg}</h1></div>${U.final ? `<section><h2>نتيجتك في كل وحدة</h2><div class="bars one" id="pu">${perUnit(z)}</div></section>` : ''}${nextBlock(z, p)}<section><h2>مراجعة الإجابات</h2><p class="mut">الإجابات الخاطئة مفتوحة، ومعها الإجابة الصحيحة والمرجع.</p>${z.items.map((it, i) => item(it, i + 1)).join('')}</section></div>`;
};

/* ---------- flashcards ---------- */
// The queue holds the cards still to learn. "Later" puts a card back three places on, so it returns soon.
let queue = null, flip = false;
const cards = () => {
  const d = deckOf(S.deck), kn = d.filter(i => S.known[i]).length; queue ||= d.filter(i => !S.known[i]); const c = U.cards[queue[0]], nx = nextStep();
  return `<div class="wrap narrow"><div class="head"><h1>بطاقات المصطلحات</h1><div class="seg" role="group" aria-label="اختر المجموعة">${[[0, 'الكل'], ...U.lessons.map(l => [l.id, 'الدرس ' + l.no])].map(([v, t]) => `<button data-a="deck" data-v="${v}" aria-pressed="${S.deck === v}">${t}</button>`).join('')}</div><p class="mut" id="kn">حفظت ${kn} من ${d.length} مصطلحًا.</p><span class="track"><i style="width:${pct(kn, d.length)}%"></i></span></div>
  ${c ? `<button class="card ${flip ? 'back' : ''}" data-a="flip" aria-live="polite">${flip ? `<span class="d">${f(c[2])}</span>` : `<b>${c[0]}</b><bdi lang="en" class="mut">${c[1]}</bdi><span class="sm mut">اضغط لترى المعنى</span>`}</button>
  <div class="row" style="justify-content:center"><button class="btn" data-a="know" data-v="1">أعرفها</button><button class="btn alt" data-a="know" data-v="0">أراجعها لاحقًا</button><button class="btn alt" data-a="mix">اخلط</button></div><p class="mut sm" style="text-align:center;margin-top:14px">البطاقة التي تؤجّلها تعود إليك بعد قليل.</p>` : `<div class="key nextbox"><h2>أحسنت، حفظت هذه المصطلحات</h2><div class="row" style="margin-top:14px">${S.deck ? `<button class="btn" data-a="open" data-v="q${S.deck}">اختبار الدرس</button>` : nx ? `<button class="btn" data-a="open" data-v="${nx.id}">تابع: ${nx.name}</button>` : ''}<button class="btn alt" data-a="redeck">راجعها من جديد</button></div></div>`}</div>`;
};

/* ---------- final exam ---------- */
const PR = { 1: 'احتمال مرتفع', 2: 'احتمال متوسط', 3: 'احتمال أقل' };
const exam = () => { const E = U.exam, mx = Math.max(...E.counts.map(c => c[1] + c[2])), mf = Math.max(...E.forms.map(c => c[1])), x = S.ex;
  const practice = () => `<div class="wrap"><section class="two even"><div class="level"><b>اختبار تجريبي</b><span class="mut">16 سؤالًا قصيرًا و4 مقالية في ${MIN} دقيقة.${S.mock != null ? ` آخر نتيجة ${S.mock}%.` : ''}</span><button class="btn" data-a="mock">ابدأ اختبارًا تجريبيًّا</button></div>
  <div class="level"><b>ملخص ليلة الاختبار</b><span class="mut">أهم ما في الوحدة في صفحة واحدة تستطيع طباعتها.</span><button class="btn alt" data-a="go" data-v="sheet">افتح الملخص</button></div>
  <div class="level"><b>ملزمة الوحدة</b><span class="mut">الشرح والأشكال والمصطلحات والتدريبات ومفتاح الإجابات، جاهزة للطباعة.</span><button class="btn alt" data-a="go" data-v="book">افتح الملزمة</button></div>
  <div class="level"><b>الاختبار الشامل</b><span class="mut">أسئلة من الوحدات كلها معًا في ${FMIN} دقيقة. ${finalNote() ? finalNote() + '.' : ''}</span><button class="btn alt" data-a="go" data-v="final">افتح الاختبار الشامل</button></div></section>
  <section style="padding-top:0"><h2>تدرّب على الأسئلة المقالية</h2><p class="mut">اكتب إجابتك، ثم قارنها بالإجابة النموذجية وصحّحها بنفسك.</p>${groups()}</section></div>`;
  const likely = () => `<div class="wrap narrow"><section><h2>أسئلة متوقّعة مع إجاباتها</h2><p class="mut">حاول الإجابة أولًا، ثم افتح السؤال وقارن.</p>${[1, 2, 3].map(p => `<h3 style="margin-top:22px">${PR[p]}</h3>${E.likely.filter(q => q.pr === p).map(q => `<details><summary>${f(q.q)}</summary><div><ul>${q.a.map(x => `<li>${f(x)}</li>`).join('')}</ul>${why(q)}${ref(q)}</div></details>`).join('')}`).join('')}</section></div>`;
  const facts = () => `<div class="wrap"><section><p class="mut" style="max-width:62ch">رتّبنا المواضيع حسب تكرارها في ${E.total} سؤالًا من اختبارات تجريبية مجمعة (2021-2022) و${E.book} سؤالًا من الكتاب. الاختبارات التجريبية ليست اختبارات نهائية رسمية، فاعتبر الترتيب توقّعًا يساعدك على تنظيم المراجعة.</p></section><section class="two" style="padding-top:0"><div><h2>أكثر المواضيع تكرارًا</h2><div style="display:grid;gap:12px;margin-top:14px">${E.counts.map(([k, n, b]) => bar(U.topics[k], (n + b) / mx * 100, `${n} تجريبي، ${b} كتاب`, n + b >= 20 ? 'hot' : '')).join('')}</div><p class="mut sm" style="margin-top:12px">الأعداد تقريبية، لأنّ بعض الأسئلة يجمع أكثر من موضوع.</p></div>
  <div><h2>شكل الأسئلة في الاختبارات التجريبية</h2><div style="display:grid;gap:12px;margin-top:14px">${E.forms.map(([k, n]) => bar(k, n / mf * 100, n)).join('')}</div></div></section></div>`;
  const tips = () => `<div class="wrap narrow"><section><h2>نصائح للإجابة</h2><div class="key"><ul>${E.tips.map(t => `<li>${t}</li>`).join('')}</ul></div></section><section style="padding-top:0"><h2>أخطاء شائعة تجنّبها</h2>${E.mistakes.map(([a, b]) => `<div class="myth"><span><span class="no">خطأ:</span> ${f(a)}</span><span><span class="ok">الصواب:</span> ${f(b)}</span></div>`).join('')}</section></div>`;
  return `<div class="wrap"><div class="head"><h1>استعد للاختبار النهائي</h1><div class="seg fit" role="group" aria-label="أقسام صفحة الاختبار النهائي">${['تدرّب', 'أسئلة متوقّعة', 'المواضيع', 'نصائح'].map((t, i) => `<button data-a="extab" data-v="${i}" aria-pressed="${x === i}">${t}</button>`).join('')}</div></div></div>${[practice, likely, facts, tips][x]()}`; };

/* ---------- one-page summary ---------- */
const sheet = () => `<div class="wrap sheet"><div class="head"><h1>ملخص ليلة الاختبار</h1><p class="mut">الوحدة ${U.id}: ${U.title}. الرقم بجانب كل عنوان هو صفحة الكتاب.</p><div class="row noprint" style="margin-top:14px"><button class="btn" data-a="print">اطبع أو احفظ PDF</button><button class="btn alt" data-a="go" data-v="exam">الاختبار النهائي</button></div></div>
  <div class="cols">${U.sheet.map(([t, p, b]) => `<section><h2>${t} <small>ص ${p}</small></h2>${b.map(block).join('')}</section>`).join('')}</div></div>`;

/* ---------- comprehensive exam ---------- */
const final = () => S.quiz ? quiz() : `<div class="wrap narrow"><div class="head"><h1>الاختبار الشامل</h1><p class="mut">اختبار واحد يجمع الوحدات كلها: ${live().map(u => u.title).join('، و')}.</p></div>
  <div class="key"><ul><li>${live().length * 13} سؤالًا في ${FMIN} دقيقة: ${live().length * 10} قصيرة و${live().length * 3} مقالية، موزّعة بالتساوي على الوحدات.</li><li>تظهر النتيجة والشرح بعد التسليم، مع نتيجتك في كل وحدة.</li><li>تتغيّر الأسئلة في كل مرة.</li></ul></div>
  ${S.mock != null ? `<div class="res"><p class="mut" style="margin:0">آخر نتيجة</p><div class="big">${S.mock}%</div>${stars(S.mock)}</div>` : ''}<div class="row" style="margin-top:20px"><button class="btn" data-a="mock">ابدأ الاختبار الشامل</button><button class="btn alt" data-a="go" data-v="home">الرئيسية</button></div>
  <section><h2>قبل أن تبدأ</h2><p class="mut">راجع ملخص ليلة الاختبار لكل وحدة:</p><div class="row">${live().map(u => `<button class="btn alt" data-a="unitsheet" data-v="${u.id}">ملخص الوحدة ${u.id}</button>`).join('')}</div></section></div>`;

/* ---------- printable booklet ---------- */
// The booklet is built from the same content as the app. Figures are still, and every step of a step-by-step figure is shown.
const still = k => `<div class="fig">${FIG.STEPS[k] ? `<div class="frames ${FIG.STEPS[k].length === 4 ? 'by2' : ''}">${FIG.STEPS[k].map(([t, x], i) => `<div>${FIG[k](i)}<p><b>${i + 1}. ${f(t)}</b> ${f(x)}</p></div>`).join('')}</div>` : k === 'arm' ? `<div class="frames by2"><div>${FIG.arm(1)}</div><div>${FIG.arm(0)}</div></div>` : FIG[k](...(k === U.hero.fig ? [U.hero.start] : []))}</div>`;
const LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز'];
// The order of the choices is mixed but the same in every printing, so the answer key always fits.
const fixed = (id, n) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 99991; const a = range(n); for (let i = n - 1; i > 0; i--) { h = (h * 7919 + 13) % 99991; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.every((x, i) => x === i) ? a.reverse() : a; };
// 18 short questions for each lesson: six at each level, taken from each topic in turn, and no diagram twice.
const bookQs = ls => { const figs = new Set(); return [1, 2, 3].flatMap(lv => { const by = {}, out = []; for (const q of pool(lv, ls)) if (!q.x) (by[q.t] ||= []).push(q); const lists = Object.values(by); while (out.length < 6 && lists.some(l => l.length)) for (const l of lists) { let q; while ((q = l.shift()) && q.fig && figs.has(q.fig)); if (q && out.length < 6) { out.push(q); if (q.fig) figs.add(q.fig); } } return out; }); };
const bookWritten = () => { const figs = new Set(); return U.written.filter(q => !q.fig || !figs.has(q.fig) && figs.add(q.fig)); };
const paperQ = (q, n) => { const o = Array.isArray(q.o) ? fixed(q.id, q.o.length) : []; return `<div class="pq"><p><b>${n}.</b> ${f(q.q)}</p>${pic(q)}${q.k === 'tf' ? '<p class="blank">( &nbsp; ) صحيحة &nbsp;&nbsp; ( &nbsp; ) خاطئة</p>' : q.k === 'order' ? `<ul class="po">${o.map(i => `<li><i></i>${f(q.o[i])}</li>`).join('')}</ul>` : q.k === 'mcq' || q.k === 'multi' ? `<ul class="po">${o.map((i, j) => `<li><b>${LET[j]}.</b> ${f(q.o[i])}</li>`).join('')}</ul>` : `<div class="pm"><ul>${q.o.map(([l]) => `<li><i></i>${q.k === 'label' ? 'رقم ' : ''}${f(l)}</li>`).join('')}</ul><ul>${o.map((i, j) => `<li><b>${LET[j]}.</b> ${f(q.o[i][1])}</li>`).join('')}</ul></div>`}</div>`; };
const paperA = q => { const o = Array.isArray(q.o) ? fixed(q.id, q.o.length) : [], at = i => LET[o.indexOf(i)]; return q.k === 'tf' ? (q.a ? 'صحيحة' : 'خاطئة') : q.k === 'mcq' ? `${at(0)}. ${f(q.o[0])}` : q.k === 'multi' ? range(q.n).map(at).sort((a, b) => LET.indexOf(a) - LET.indexOf(b)).join('، ') : q.k === 'order' ? q.o.map(f).join('، ثم ') : q.o.map(([l, r], i) => `${f(l)}: ${at(i)}`).join('، '); };
const book = () => {
  const sets = U.lessons.map(l => [l, bookQs(l.id)]), W = bookWritten(), last = sets.length; let n = 0;
  const parts = [...U.lessons.map(l => `الدرس ${l.no}: ${l.title}`), 'المصطلحات', 'أخطاء شائعة', 'تدريبات قصيرة', 'أسئلة مقالية', 'أسئلة متوقّعة مع إجاباتها', 'مفتاح الإجابات'], H = i => `<h2 id="bk${i}" tabindex="-1">${parts[i]}</h2>`;
  return `<div class="wrap narrow book"><div class="head cover"><p class="mut">أحياء 12، ملزمة الوحدة ${U.id}</p><h1>${U.title}</h1><p class="mut"><bdi lang="en">${U.en}</bdi></p>
  <div class="row noprint" style="margin:14px 0"><button class="btn" data-a="print">اطبع أو احفظ PDF</button><button class="btn alt" data-a="go" data-v="exam">الاختبار النهائي</button></div><p class="name">الاسم: <i></i> الصف: <i></i></p>
  <div class="toc"><b>المحتويات</b><ol>${parts.map((t, i) => `<li><button data-a="jumpto" data-v="${i}">${t}</button></li>`).join('')}</ol></div><p class="mut sm">الأرقام بجانب العناوين هي صفحات كتاب الطالب. الأسئلة والرسوم من إعداد التطبيق وليست من الكتاب.</p></div>
  ${U.lessons.map((l, i) => `<section class="ch">${H(i)}${partsOf(l.id).map(x => `<article><h3>${x.t} <small>${pages(x.p)}${x.extra ? '، إثرائي' : ''}</small></h3>${x.body.map(b => block(b, still)).join('')}</article>`).join('')}</section>`).join('')}
  <section class="ch">${H(last)}<dl>${U.cards.map(c => `<div><dt>${c[0]} <bdi lang="en">${c[1]}</bdi></dt><dd>${f(c[2])}</dd></div>`).join('')}</dl></section>
  <section>${H(last + 1)}${U.exam.mistakes.map(([a, b]) => `<div class="myth"><span><span class="no">خطأ:</span> ${f(a)}</span><span><span class="ok">الصواب:</span> ${f(b)}</span></div>`).join('')}</section>
  <section class="ch">${H(last + 2)}<p class="mut sm">في أسئلة الاختيار اكتب حرف الإجابة. في أسئلة الترتيب اكتب الرقم داخل المربع. في أسئلة المطابقة اكتب الحرف المناسب داخل المربع.</p>${sets.map(([l, qs]) => `<h3>الدرس ${l.no}: ${l.title}</h3>${qs.map(q => paperQ(q, ++n)).join('')}`).join('')}</section>
  <section class="ch">${H(last + 3)}${W.map((q, i) => `<div class="pq"><p><b>${i + 1}.</b> ${f(q.q)}</p>${pic(q)}${q.ps.map(([p, a], j) => `${p ? `<p>${q.ps.length > 1 ? AB[j] + '. ' : ''}${f(p)}</p>` : ''}${'<i class="ln"></i>'.repeat(q.g === 'term' ? 1 : a.length + (q.g === 'why' ? 1 : 0))}`).join('')}</div>`).join('')}</section>
  <section class="ch">${H(last + 4)}${U.exam.likely.map((q, i) => `<div class="pq"><p><b>${i + 1}. ${f(q.q)}</b> <small class="mut">${PR[q.pr]}، ${pages(q.p)}</small></p><ul>${q.a.map(x => `<li>${f(x)}</li>`).join('')}</ul></div>`).join('')}</section>
  <section class="ch key2">${H(last + 5)}<h3>التدريبات القصيرة</h3>${(n = 0, sets.flatMap(s => s[1]).map(q => `<p class="ka"><b>${++n}.</b> <b>${paperA(q)}</b><br>${f(q.e)} <small class="mut">${pages(q.p)}</small></p>`).join(''))}
  <h3>الأسئلة المقالية</h3>${W.map((q, i) => `<div class="ka"><b>${i + 1}.</b> ${q.ps.map(([p, a], j) => `${q.ps.length > 1 ? `<b>${AB[j]}.</b> ` : ''}${a.map(f).join(' ')}`).join('<br>')} <small class="mut">${pages(q.p)}</small></div>`).join('')}</section></div>`;
};

/* ---------- rendering and events ---------- */
const VIEW = { home, notes, quiz, cards, exam, sheet, book, final };
const render = top => { const r = route(); $('#unit').textContent = U.final ? 'الوحدات كلها' : 'الوحدة ' + U.id; $('#nav').innerHTML = TABS.map(([h, t, d]) => `<a href="#${h}" ${h === r ? 'aria-current="page"' : h === 'exam' && ['sheet', 'book', 'final'].includes(r) ? 'aria-current="true"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${t}</a>`).join(''); app.innerHTML = VIEW[r](); if (top) { scrollTo(0, 0); ($('#qh') || app).focus({ preventScroll: true }); } };
let box = null; // id of the quick question being answered in the notes, or null in a quiz
const cur = () => box ? quickItems(partAt()[2]).find(i => i.id === box) : S.quiz.items[S.quiz.i];
const setPart = i => { S.part[S.noteLs] = i; save(); render(true); };
let resetArm = false;
const openUnit = id => { setUnit(id); go('home'); };
const ACT = {
  unit: v => openUnit(+v),
  go: v => { browse = v === 'quiz2'; if (browse) { if (!busy()) S.quiz = null; save(); v = 'quiz'; } go(v); }, keep: () => { $('#ask').close(); browse = false; go('quiz'); }, fresh: () => { $('#ask').close(); const f = pending; pending = null; f?.(); }, cancel: () => $('#ask').close(), print: () => print(), extab: v => { S.ex = +v; save(); render(); refocus('extab', v); }, open: v => openStep(v), part: v => { const n = partAt()[2]; if (+v > (S.part[S.noteLs] || 0)) S.path['n-' + n.id] = 1; setPart(+v); },
  unitsheet: v => { setUnit(+v); go('sheet'); }, jumpto: v => { const e = $('#bk' + v); e.scrollIntoView(); e.focus({ preventScroll: true }); },
  topart: v => { if (U.final) { const i = v.indexOf('-'); setUnit(+v.slice(0, i)); v = v.slice(i + 1); } const n = U.notes.find(x => x.id === v); S.noteLs = n.ls; S.part[n.ls] = partsOf(n.ls).indexOf(n); delete S.quick[v]; save(); go('notes'); }, scope: v => { S.scope = +v; save(); render(); }, start: v => start(+v), 
  lesson: v => { S.noteLs = +v; save(); render(true); },
  arm: () => { armUp = !armUp; $('#arm').outerHTML = armFig(); $('[data-a=arm]').focus({ preventScroll: true }); }, step: (v, b) => { const k = b.closest('.stepper').dataset.k; stepAt[k] = +v; b.closest('.stepper').outerHTML = stepFig(k); $(`.stepper[data-k=${k}] .dots [data-v="${v}"]`).focus({ preventScroll: true }); },
  pick: v => { const it = cur(), q = Q(it.id); if (q.k === 'tf') it.ans = v === 'true'; else if (q.k === 'mcq') it.ans = +v; else { const a = it.ans || [], i = a.indexOf(+v); if (i >= 0) a.splice(i, 1); else if (q.k === 'order' || a.length < q.n) a.push(+v); else { a.shift(); a.push(+v); } it.ans = a; } save(); render(); refocus('pick', v); },
  slot: v => { const it = cur(); if (it.act === +v && it.ans?.[v] !== undefined) delete it.ans[v]; it.act = +v; save(); render(); refocus('slot', v); },
  chip: v => { const it = cur(), n = Q(it.id).o.length, a = it.ans || {}; for (const k in a) if (a[k] === +v) delete a[k]; a[it.act] = +v; it.ans = a; const nx = range(n).map(i => (it.act + i) % n).find(i => a[i] === undefined); if (nx !== undefined) it.act = nx; save(); render(); refocus('chip', v); },
  check: () => { mark(cur()); if (box) { const n = partAt()[2]; if (quickItems(n).every(i => i.ok !== null)) S.path['n-' + n.id] = 1; save(); render(); const e = $(`[data-q="${box}"] .fb`); e.scrollIntoView({ block: 'nearest' }); e.tabIndex = -1; e.focus({ preventScroll: true }); return; } save(); render(); if (Q(cur().id).k === 'open') return scrollTo(0, 0), $('#qh').focus({ preventScroll: true }); $('.fb').scrollIntoView({ block: 'nearest' }); $('[data-a=next]').focus({ preventScroll: true }); },
  next: () => { const z = S.quiz; if (z.i === z.items.length - 1) return finish(); z.i++; quitArm = 0; save(); render(true); },
  nav: v => { S.quiz.i = +v; quitArm = 0; save(); render(true); },
  submit: () => { if (quitArm !== 2 && S.quiz.items.some(i => !full(Q(i.id), i))) { quitArm = 2; return render(); } finish(); },
  quit: () => { if (!quitArm) { quitArm = 1; return render(); } quitArm = 0; S.quiz = null; save(); render(true); },
  close: () => { S.quiz = null; save(); render(true); }, again: () => { const z = S.quiz; if (z.mode === 'mock') mock(); else if (z.mode === 'level') { S.scope = z.scope; start(z.lv); } else if (z.mode === 'path') pathQuiz(z.scope); else if (z.mode === 'written') written(z.g); else begin(z.mode, shuffle(z.items.map(i => i.id))); },
  mistakes: () => { const z = S.quiz, here = z?.done && route() === 'quiz' ? z.items.filter(i => i.ok === 0).map(i => i.id) : null; begin('mistakes', shuffle(here?.length ? here : wrongIds()).slice(0, 10)); }, mock, written,
  reset: (_, b) => { if (!resetArm) { resetArm = true; b.textContent = 'اضغط مرة أخرى للمسح'; return; } resetArm = false; { const { scope, noteLs, deck, ex } = S; S = { ...fresh(), scope, noteLs, deck, ex }; } queue = null; save(); render(); },
  deck: v => { S.deck = +v; queue = null; flip = false; save(); render(); }, flip: () => { flip = !flip; render(); $('.card').focus({ preventScroll: true }); }, mix: () => { queue = shuffle(queue); flip = false; render(); },
  redeck: () => { deckOf(S.deck).forEach(i => delete S.known[i]); queue = null; save(); render(); },
  know: v => { const id = queue.shift(); if (+v) S.known[id] = 1; else queue.splice(3, 0, id); flip = false; save(); render(); refocus('know', v); }
};
const refocus = (a, v) => (box ? $(`[data-q="${box}"]`) : app).querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({ preventScroll: true });
document.addEventListener('click', e => { const n = e.target.closest('#nav a'); if (n && browse) { browse = false; if (n.hash === location.hash) render(true); } });
$('#ask').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a](); });
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) box = b.closest('[data-q]')?.dataset.q || null, ACT[b.dataset.a](b.dataset.v, b); });
app.addEventListener('input', e => { if (e.target.id === 'simr') { sim = e.target.value / 100; $('#simfig').innerHTML = FIG[U.hero.fig](sim); } if (e.target.dataset.p) { const it = cur(); (it.ans ||= [])[+e.target.dataset.p] = e.target.value; save(); } });
app.addEventListener('change', e => { if (e.target.id === 'part') return setPart(+e.target.value); const d = e.target.dataset; if (!d.t) return; const it = S.quiz.items.find(i => i.id === d.t), s = new Set(it.pts || []); e.target.checked ? s.add(+d.i) : s.delete(+d.i); it.pts = [...s]; const z = S.quiz, [g, t, p] = score(z); if (z.done) z.mode === 'mock' ? S.mock = p : keep(it); save(); if (z.done) $('#sc').innerHTML = `<div class="big">${p}%</div>${stars(p)}<p>${g} من ${t}</p>`; if (z.done && U.final) $('#pu').innerHTML = perUnit(z); });
// A link that ends in #u2 opens Unit 2.
const linked = () => { const m = location.hash.match(/^#u(\d+)$/); if (m) { history.replaceState(null, '', '#home'); setUnit(+m[1]); } };
addEventListener('hashchange', () => { linked(); sync(); if (route() !== 'quiz') browse = false; quitArm = 0; resetArm = false; flip = false; if (route() === 'cards') queue = null; render(true); });
setInterval(() => { const z = S.quiz; if (z?.mode !== 'mock' || z.done) return; if (Date.now() >= z.ends) return finish(); const c = $('#clock'); if (c) c.textContent = left(); }, 1000);
setUnit(lastUnit()); linked(); sync();
// d is the state from before a live update of the app page. Older versions sent Unit 1's progress on its own.
const boot = d => { if (d?.best) d = { unit: 1, S: d }; if (d?.S) { setUnit(d.unit); Object.assign(S, valid(d.S)); sync(); } render(); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ unit: U.id, S }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
