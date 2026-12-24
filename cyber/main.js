/* XH_OS // English portfolio */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth <= 860;
// the same scale unit as --U in style.css, so sizes set from JS scale with the page
const UNIT = () => isMobile() ? 1 : Math.max(0.62, Math.min(innerWidth / 1440, innerHeight / 810));
const S = window.SITE || {};
const W = window.WORKS || [];
const byId = Object.fromEntries(W.map(w => [w.id, w]));

// the original photos also come in a smaller -s version; uploaded images have one size
// this edition lives in /cyber, so every image path from the shared content gets ../ in front
const img = (p, small) => '../' + (small && /^img\/[^/]+\/\d+\.webp$/.test(p) ? p.replace(/\.webp$/, '-s.webp') : p);
// every work has an access code: year, month, then its number within that month, e.g. 25.10.#2
const hashOf = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MON_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ACC = {};
{
  const count = {};
  W.forEach(w => {
    const yy = (String(w.year).match(/\d{4}/) || ['2000'])[0].slice(2);
    const m = String(w.date).toLowerCase().match(/jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec/), n = String(w.date).match(/\d{4}\.(\d{1,2})/);
    const mm = String(m ? MON.indexOf(m[0]) + 1 : n ? +n[1] : 1).padStart(2, '0');
    count[yy + mm] = (count[yy + mm] || 0) + 1;
    ACC[w.id] = [yy, mm, '#' + count[yy + mm]];
  });
}
const code = id => (ACC[id] || ['--', '--', '---']).join('.');
const parts = m => String(m || '').split(/\s*·\s*/).filter(Boolean);
const FEAT = W.filter(w => w.featured > 0).sort((a, b) => a.featured - b.featured);
const CATS = [...new Set(W.map(w => w.cat).filter(Boolean))];

/* ---------- text effects ---------- */
const GLYPHS = '!<>/\\[]{}=+*^?#_01ABCDEFX';
function scramble(el, text, dur = 700) {
  if (!el) return;
  cancelAnimationFrame(el._raf);
  if (RM || !(dur > 0)) { el.textContent = text; return; }
  const start = performance.now(), n = text.length;
  const step = now => {
    const t = Math.max(0, Math.min(1, (now - start) / dur));
    const done = Math.floor(t * n);
    let out = text.slice(0, done);
    for (let i = done; i < n; i++) out += text[i] === ' ' ? ' ' : (i < done + 14 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : '');
    el.textContent = out;
    if (t < 1) el._raf = requestAnimationFrame(step); else el.textContent = text;
  };
  el._raf = requestAnimationFrame(step);
}
function glitch(el) {
  if (RM || !el || el.classList.contains('glitching')) return;
  el.classList.add('glitching');
  setTimeout(() => el.classList.remove('glitching'), 380);
}
function setGl(el, text) { el.textContent = text; el.dataset.text = text; el.classList.add('gl'); }

/* ---------- static texts ---------- */
$$('[data-k]').forEach(e => { const v = S[e.dataset.k]; if (v) e.textContent = v; });
if (S.cv) $$('a[href="../cv.pdf"]').forEach(a => a.setAttribute('href', '../' + String(S.cv).replace(/^\/+/, '')));

/* ---------- boot ---------- */
(function boot() {
  const log = $('.boot-log'), bar = $('.boot-bar i'), pct = $('.boot-pct');
  const lines = [
    '> XH_OS v2.0.26 // cold boot',
    `> mounting /shards ............ <b>${String(W.length).padStart(2, '0')} found</b>`,
    '> calibrating optics ........... <b>ok</b>',
    '> decrypting subject file ...... <b>ok</b>',
    '> node: new york ............... <b>40.71N 74.00W</b>',
    '> welcome back.'
  ];
  const first = FEAT[0] ? new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = img(FEAT[0].cover); }) : Promise.resolve();
  const ready = Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, first]), new Promise(r => setTimeout(r, 2600))]);
  const per = RM ? 0 : 170;
  let i = 0;
  const tick = () => {
    if (i < lines.length) {
      log.innerHTML += (i ? '\n' : '') + lines[i];
      i++;
      const p = Math.round(i / lines.length * 100);
      bar.style.width = p + '%'; pct.textContent = String(p).padStart(3, '0') + '%';
      setTimeout(tick, per);
    } else ready.then(() => setTimeout(done, per));
  };
  const done = () => {
    document.body.classList.add('ready');
    document.body.classList.remove('booting');
    setTimeout(() => $$('.h-name .gl').forEach(glitch), 250);
    setTimeout(() => { const b = $('.boot'); if (b) b.remove(); }, 600);
  };
  const ss = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  // came through the breach on the clean site: say so, and always play the full boot
  if (ss('xh-breach')) {
    lines.splice(1, 0, '> breach detected // signal rerouted from the clean view', '> ICE bypassed ................ <b>ok</b>');
    lines[lines.length - 1] = '> welcome to the other side.';
    try { sessionStorage.removeItem('xh-breach'); } catch (e) {}
  } else if (ss('xh-booted')) lines.splice(1, 4);
  try { sessionStorage.setItem('xh-booted', '1'); } catch (e) {}
  tick();
})();

/* ---------- random glitches on visible headlines ---------- */
const glVisible = new Set();
const glObs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? glVisible.add(e.target) : glVisible.delete(e.target)));
const watchGl = () => $$('.gl').forEach(el => { if (!el._gw) { el._gw = 1; glObs.observe(el); el.addEventListener('mouseenter', () => glitch(el)); } });
watchGl();
(function loop() {
  setTimeout(() => {
    const arr = [...glVisible].filter(el => !el.closest('[hidden]'));
    if (arr.length && !document.hidden) glitch(arr[(Math.random() * arr.length) | 0]);
    loop();
  }, 1800 + Math.random() * 2600);
})();

/* ---------- clock, progress, active section ---------- */
const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const clock = () => {
  const t = fmt.format(new Date()).replace(/^24/, '00');
  $('.hb-clock').textContent = 'NYC ' + t;
  $('.cm-clock').textContent = t.slice(0, 5);
};
clock(); setInterval(clock, 1000);

const prog = $('.hb-prog');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  prog.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const id = e.target.dataset.sec;
  $('.hb-sec').textContent = 'SEC//' + id.toUpperCase();
  $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.sec === id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('[data-sec]').forEach(s => s.matches('section') && secObs.observe(s));

/* ---------- mobile menu ---------- */
const menuBtn = $('.menu-btn');
const setMenu = on => { document.body.classList.toggle('menu', on); menuBtn.setAttribute('aria-expanded', on); $('.m-menu').setAttribute('aria-hidden', !on); };
menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu')));
$$('.m-menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---------- hero scanner ---------- */
(function scanner() {
  const view = $('.sc-view'), im = $('.sc-img'), n = $('.sc-n');
  const list = FEAT.length ? FEAT : W.slice(0, 6);
  if (!list.length) return;
  let k = 0, hold = false;
  const show = (i, first) => {
    k = (i + list.length) % list.length;
    const w = list[k];
    const apply = () => { im.src = img(w.cover); im.alt = w.title; };
    if (first || RM) apply();
    else { view.classList.remove('swap'); void view.offsetWidth; view.classList.add('swap'); setTimeout(apply, 60); }
    n.textContent = String(k + 1).padStart(2, '0') + '/' + String(list.length).padStart(2, '0');
    scramble($('.sc-t'), w.title.toUpperCase(), first ? 0 : 600);
    scramble($('.sc-c'), w.cat.toUpperCase(), first ? 0 : 600);
    scramble($('.sc-y'), w.year, first ? 0 : 400);
    view.dataset.id = w.id;
  };
  show(0, true);
  // preload the rest so swaps are instant
  list.slice(1).forEach(w => { const i = new Image(); i.src = img(w.cover); });
  setInterval(() => { if (!hold && !document.hidden && !document.body.classList.contains('case-open')) show(k + 1); }, 6000);
  view.addEventListener('mouseenter', () => hold = true);
  view.addEventListener('mouseleave', () => hold = false);
  view.addEventListener('click', () => go(view.dataset.id));
})();

/* ---------- quickhack breach: year → month → work code. Every live code leads to a work. ----------
   Row 0 holds the years. Picking one decodes its column into that year's months; picking a month decodes its row
   into the work codes of that month. Click another code on a level to switch, the same code to cancel. */
(function breach() {
  const grid = $('.br-grid'), st = $('.br-st'), box = $('.breach'), tgUl = $('.br-tg'), bufEl = $('.br-buf'), peek = $('.br-peek');
  if (!grid || !W.length) { if (box) box.hidden = true; return; }
  const shuffle = a => a.slice().sort(() => Math.random() - 0.5);
  const FILL = ['1C', '55', 'BD', 'E9', '7A', 'FF'];
  const filler = () => FILL[(Math.random() * FILL.length) | 0];
  const years = [...new Set(W.map(w => ACC[w.id][0]))].sort();
  const monthsOf = y => [...new Set(W.filter(w => ACC[w.id][0] === y).map(w => ACC[w.id][1]))].sort();
  const worksOf = (y, m) => W.filter(w => ACC[w.id][0] === y && ACC[w.id][1] === m);
  // a year's months fill two columns (its own and the next one), so the matrix stays short
  const COLS = 5, ROWS = 1 + Math.max(4, ...years.map(y => Math.ceil(monthsOf(y).length / 2)));
  grid.style.setProperty('--cols', COLS);
  bufEl.innerHTML = '<i></i><i></i><i></i>';
  const slots = $$('i', bufEl);
  let cells = [], yCol = null, mRow = null, mCol = null, busy = false, targets = [], inPanel = false;
  const mCols = () => yCol + 1 < COLS ? [yCol, yCol + 1] : [yCol - 1, yCol];
  const at = (r, c) => cells[r * COLS + c];
  const setCell = (b, kind, text, val, anim) => {
    b.dataset.kind = kind; b.dataset.v = val || '';
    if (anim && !RM) { scramble(b, text, 260); b.classList.remove('dec'); void b.offsetWidth; b.classList.add('dec'); } else b.textContent = text;
  };
  const toFill = (b, anim) => setCell(b, 'fill', filler(), '', anim);
  const build = () => {
    grid.innerHTML = ''; cells = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.r = r; b.dataset.c = c;
      toFill(b); grid.appendChild(b); cells.push(b);
    }
    shuffle([...Array(COLS).keys()]).slice(0, years.length).sort((a, b) => a - b).forEach((c, i) => setCell(at(0, c), 'year', years[i], years[i]));
    yCol = mRow = mCol = null; busy = false;
    box.classList.remove('win');
    st.textContent = 'READY';
    peek.textContent = idle();
    paint();
  };
  const idle = () => '> Pick year, month, number';
  const yearAtCol = () => at(0, yCol).dataset.v;
  const monthAtRow = () => at(mRow, mCol).dataset.v;
  const clearMonths = () => { for (let r = 1; r < ROWS; r++) mCols().forEach(c => toFill(at(r, c), true)); };
  const clearWorks = () => { const mc = mCols(); for (let c = 0; c < COLS; c++) if (!mc.includes(c)) toFill(at(mRow, c), true); };
  const openYear = c => {
    yCol = c; mRow = mCol = null;
    const mc = mCols();
    monthsOf(at(0, c).dataset.v).forEach((m, i) => setCell(at(1 + Math.floor(i / 2), mc[i % 2]), 'month', m, m, true));
  };
  const openMonth = (r, c) => {
    mRow = r; mCol = c;
    const mc = mCols();
    const list = worksOf(yearAtCol(), at(r, c).dataset.v);
    const free = shuffle([...Array(COLS).keys()].filter(x => !mc.includes(x))).slice(0, list.length).sort((a, b) => a - b);
    list.forEach((w, i) => setCell(at(r, free[i]), 'work', ACC[w.id][2], w.id, true));
  };
  const paint = () => {
    const want = tgUl._w ? wantFor(tgUl._w) : null;
    cells.forEach(b => {
      const k = b.dataset.kind, r = +b.dataset.r, c = +b.dataset.c;
      const live = !busy && (k === 'year' || k === 'month' || (k === 'work' && r === mRow));
      const lane = live && (yCol == null ? k === 'year' : mRow == null ? k === 'month' : k === 'work');
      b.disabled = !live;
      b.classList.toggle('live', live);
      b.classList.toggle('lane', lane);
      b.classList.toggle('picked', (k === 'year' && c === yCol) || (k === 'month' && c === mCol && r === mRow));
      b.classList.toggle('hint', live && want === b);
    });
    const buf = [yCol != null ? yearAtCol() : '', mRow != null ? monthAtRow() : '', ''];
    slots.forEach((s, i) => { if (i < 2) { s.textContent = buf[i]; s.classList.toggle('on', !!buf[i]); } });
    if (!busy) { slots[2].textContent = ''; slots[2].classList.remove('on'); }
    st.textContent = busy ? st.textContent : yCol == null ? 'READY' : mRow == null ? 'BUFFER 1/3' : 'BUFFER 2/3';
    $$('li', tgUl).forEach((li, i) => {
      const w = targets[i], k = w && ACC[w.id];
      if (!k) return;
      const ok = [yCol != null && yearAtCol() === k[0], yCol != null && mRow != null && yearAtCol() === k[0] && monthAtRow() === k[1]];
      $$('em', li).forEach((e, x) => e.classList.toggle('ok', !!ok[x]));
    });
  };
  // the next cell to click for a target: its year, then its month, then its code
  const wantFor = w => {
    const [y, m] = ACC[w.id];
    const yc = cells.find(b => b.dataset.kind === 'year' && b.dataset.v === y);
    if (yCol == null || yearAtCol() !== y) return yc;
    const mc = cells.find(b => b.dataset.kind === 'month' && b.dataset.v === m);
    if (mRow == null || monthAtRow() !== m) return mc;
    return cells.find(b => b.dataset.kind === 'work' && b.dataset.v === w.id);
  };
  const showTargets = first => {
    const pool = shuffle(W.filter(w => !targets.includes(w)));
    targets = (pool.length >= 3 ? pool : shuffle(W)).slice(0, 3);
    const html = targets.map((w, i) => `<li data-i="${i}"><b>${esc(w.title)}</b><span>${ACC[w.id].map(c => `<em>${c}</em>`).join('')}</span></li>`).join('');
    const put = () => { tgUl.innerHTML = html; paint(); };
    if (first || RM) return put();
    // old three slide up and out, then the new three bounce up from below
    tgUl.classList.remove('tg-in'); tgUl.classList.add('tg-out');
    clearTimeout(tgUl._t1); clearTimeout(tgUl._t2);
    tgUl._t1 = setTimeout(() => {
      put(); tgUl.classList.remove('tg-out'); void tgUl.offsetWidth; tgUl.classList.add('tg-in');
      tgUl._t2 = setTimeout(() => tgUl.classList.remove('tg-in'), 900);
    }, 400);
  };
  const track = li => { tgUl._w = targets[+li.dataset.i]; $$('li', tgUl).forEach(x => x.classList.toggle('on', x === li)); paint(); };
  tgUl.addEventListener('mouseover', e => { const li = e.target.closest('li'); if (li) track(li); });
  tgUl.addEventListener('click', e => { const li = e.target.closest('li'); if (li) track(li); });
  box.addEventListener('mouseenter', () => inPanel = true);
  box.addEventListener('mouseleave', () => { inPanel = false; tgUl._w = null; $$('li', tgUl).forEach(x => x.classList.remove('on')); paint(); });
  const describe = b => {
    const k = b.dataset.kind, v = b.dataset.v;
    if (k === 'year') { const n = W.filter(w => ACC[w.id][0] === v).length; return `> 20${v} // ${n} work${n > 1 ? 's' : ''}`; }
    if (k === 'month') { const n = worksOf(yearAtCol(), v).length; return `> ${MON_FULL[+v - 1]} 20${yearAtCol()} // ${n} work${n > 1 ? 's' : ''}`; }
    if (k === 'work') { const w = byId[v]; return `> ${w.title} // ${w.cat}`; }
    return '> Encrypted';
  };
  grid.addEventListener('mouseover', e => {
    const b = e.target.closest('button'); if (!b) return;
    peek.textContent = b.classList.contains('picked') ? describe(b) + ' (click to cancel)' : describe(b);
    peek.classList.toggle('dim', b.dataset.kind === 'fill');
    cells.forEach(x => x.classList.toggle('x', x !== b && (x.dataset.r === b.dataset.r || x.dataset.c === b.dataset.c)));
  });
  grid.addEventListener('mouseleave', () => { cells.forEach(x => x.classList.remove('x')); peek.textContent = idle(); peek.classList.remove('dim'); });
  grid.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const k = b.dataset.kind, r = +b.dataset.r, c = +b.dataset.c;
    if (k === 'year') {
      if (mRow != null) clearWorks();
      if (yCol != null) clearMonths();
      if (yCol === c) { yCol = mRow = mCol = null; }   // same year: cancel
      else openYear(c);                                 // another year: switch
    } else if (k === 'month') {
      if (mRow != null) clearWorks();
      if (mRow === r && mCol === c) mRow = mCol = null; else openMonth(r, c);   // same month: cancel, another: switch
    } else if (k === 'work') {
      const w = byId[b.dataset.v];
      busy = true; box.classList.add('win');
      slots[2].textContent = ACC[w.id][2]; slots[2].classList.add('on');
      st.textContent = 'ACCESS ' + code(w.id);
      peek.textContent = `> Opening ${w.title}`;
      paint();
      setTimeout(() => { go(w.id); setTimeout(build, 900); }, 700);
      return;
    }
    peek.textContent = describe(b);
    paint();
  });
  $('.br-re').addEventListener('click', () => { if (!busy) build(); });
  build(); showTargets(true);
  // targets keep rotating, even with a year or month picked; they only hold still while the pointer is on the panel
  setInterval(() => { if (!inPanel && !busy && !document.hidden && !document.body.classList.contains('case-open')) showTargets(); }, 4500);
})();

/* ---------- featured journal ---------- */
(function journal() {
  const ol = $('.jr-list'), panel = $('.jr-panel');
  if (!FEAT.length) { $('#featured').hidden = true; return; }
  ol.innerHTML = FEAT.map((w, i) => `<li><button type="button" role="tab" aria-selected="false" data-i="${i}">
    <span class="dia" aria-hidden="true"></span>
    <span><b>${esc(w.title)}</b><small>${esc(w.cat)} // ${esc(w.year)}</small></span>
    <span class="trk" aria-hidden="true">TRACKED</span></button></li>`).join('');
  let cur = -1;
  const sel = (i, first) => {
    if (i === cur) return;
    cur = i;
    const w = FEAT[i];
    $$('button', ol).forEach((b, j) => b.setAttribute('aria-selected', j === i));
    const pic = $('.jr-img img');
    pic.src = img(w.cover); pic.alt = w.title;
    $('.jr-head').textContent = 'Job // ' + String(i + 1).padStart(2, '0') + ' of ' + String(FEAT.length).padStart(2, '0');
    $('.jr-code').textContent = code(w.id);
    $('.jr-cat').textContent = w.cat;
    const t = $('.jr-t'); setGl(t, w.title); watchGl();
    $('.jr-d').textContent = w.desc;
    $('.jr-meta').innerHTML = [['Date', w.date], ['Medium', parts(w.medium).join(' / ')], ['Size', w.size]]
      .filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('');
    if (!first) { panel.classList.remove('swap'); $('.jr-img').classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); $('.jr-img').classList.add('swap'); glitch(t); }
  };
  ol.addEventListener('click', e => { const b = e.target.closest('button'); if (b) sel(+b.dataset.i); });
  ol.addEventListener('mouseover', e => { if (isMobile()) return; const b = e.target.closest('button'); if (b) sel(+b.dataset.i); });
  ol.addEventListener('keydown', e => {
    if (!/Arrow(Up|Down|Left|Right)/.test(e.key)) return;
    e.preventDefault();
    const n = (cur + (/Up|Left/.test(e.key) ? -1 : 1) + FEAT.length) % FEAT.length;
    sel(n); $$('button', ol)[n].focus();
  });
  const open = () => go(FEAT[cur].id);
  $('.jr-open').addEventListener('click', open);
  $('.jr-img').addEventListener('click', open);
  sel(0, true);
})();

/* ---------- archive: a pile of files ---------- */
(function archive() {
  const tabs = $('.tabs'), pile = $('.pile');
  const all = [['All', W.length], ...CATS.map(c => [c, W.filter(w => w.cat === c).length])];
  tabs.innerHTML = all.map(([c, n], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-c="${i ? esc(c) : ''}">${esc(c)}<sup>${String(n).padStart(2, '0')}</sup></button>`).join('');
  pile.innerHTML = W.map(w => `<a class="file" href="#work-${w.id}" data-id="${w.id}" data-cat="${esc(w.cat)}" aria-label="${esc(w.title)}, ${esc(w.cat)}, ${esc(w.year)}">
    <span class="f-tab mono">${code(w.id)}</span>
    <span class="f-sheet">
      <span class="f-head"><b>${esc(w.title)}</b><small>${esc(w.cat)} // ${esc(w.year)}</small></span>
      <span class="f-photo"><img src="${img(w.cover, true)}" alt="" loading="lazy" decoding="async"></span>
      <span class="f-foot"><span class="f-bar"></span><span>${esc(w.date)}</span></span>
    </span>
    <span class="f-stamp">Open file</span></a>`).join('');
  const files = $$('.file', pile);
  let cat = '';
  const rand = (id, k) => ((hashOf(id + k) % 1000) / 1000) * 2 - 1;   // stable -1..1 per file
  const layout = (stagger) => {
    const vis = files.filter(f => !cat || f.dataset.cat === cat);
    const mob = isMobile();
    const cw = pile.clientWidth, fw = files[0].offsetWidth, fh = files[0].offsetHeight;
    const n = vis.length, cols = Math.max(1, Math.min(mob ? 2 : 6, n)), rows = Math.ceil(n / cols);
    const stepX = cols > 1 ? Math.min((cw - fw) / (cols - 1), fw * 1.3) : 0;
    const stepY = fh * (mob ? 0.97 : 0.76);
    const top = fh * 0.12;
    files.forEach(f => f.classList.toggle('out', !vis.includes(f)));
    vis.forEach((f, i) => {
      const id = f.dataset.id, row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), col = i % cols;
      const rowW = fw + stepX * (inRow - 1);
      const x = (cw - rowW) / 2 + col * stepX + rand(id, 'x') * fw * (mob ? 0.04 : 0.1);
      const y = top + row * stepY + rand(id, 'y') * fh * 0.06 + (col % 2 ? fh * 0.05 : 0);
      const r = rand(id, 'r') * (mob ? 3.5 : 7);
      f.style.setProperty('--x', x.toFixed(1) + 'px');
      f.style.setProperty('--y', y.toFixed(1) + 'px');
      f.style.setProperty('--r', r.toFixed(2) + 'deg');
      f.style.setProperty('--z', 10 + row * 10 + col);   // right-hand files sit on top, so every title stays readable
      f.style.setProperty('--d', stagger ? (i * 0.03).toFixed(2) + 's' : '0s');
    });
    pile.style.height = (top + (rows - 1) * stepY + fh * 1.12 + 20 * UNIT()) + 'px';
  };
  /* drag files around the desk; they fly home 2 s after you let go, or as soon as you scroll away */
  let drag = null, justDragged = false, topZ = 400;
  const home = f => {
    clearTimeout(f._home);
    if (!f.classList.contains('dropped')) return;
    f.classList.remove('dropped'); f.classList.add('homing');
    f.style.removeProperty('--dx'); f.style.removeProperty('--dy'); f.style.removeProperty('--rd');
    f.style.setProperty('--z', f._z);
    setTimeout(() => f.classList.remove('homing'), 800);
  };
  const homeAll = () => files.forEach(home);
  const start = (f, x, y) => {
    clearTimeout(f._home);
    if (!f.classList.contains('dropped')) f._z = f.style.getPropertyValue('--z');
    drag = { f, x, y, dx: parseFloat(f.style.getPropertyValue('--dx')) || 0, dy: parseFloat(f.style.getPropertyValue('--dy')) || 0, moved: false };
  };
  const move = (x, y) => {
    if (!drag) return false;
    const ddx = x - drag.x, ddy = y - drag.y;
    if (!drag.moved && Math.hypot(ddx, ddy) < 5) return false;
    if (!drag.moved) {
      drag.moved = true;
      drag.f.classList.add('drag', 'dropped'); drag.f.classList.remove('homing');
      drag.f.style.setProperty('--z', ++topZ);
      drag.f.style.setProperty('--rd', ((Math.random() - 0.5) * 10).toFixed(1) + 'deg');
      pile.classList.add('dragging');
    }
    drag.f.style.setProperty('--dx', (drag.dx + ddx).toFixed(1) + 'px');
    drag.f.style.setProperty('--dy', (drag.dy + ddy).toFixed(1) + 'px');
    return true;
  };
  const end = () => {
    if (!drag) return;
    const { f, moved } = drag;
    drag = null;
    lastY = scrollY;
    pile.classList.remove('dragging');
    f.classList.remove('drag');
    if (moved) {
      justDragged = true; setTimeout(() => { justDragged = false; }, 0);
      f._home = setTimeout(() => home(f), 2000);
    }
  };
  pile.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const f = e.target.closest('.file'); if (!f) return;
    e.preventDefault();   // no native link or image dragging
    start(f, e.clientX, e.clientY);
  });
  addEventListener('pointermove', e => { if (drag && e.pointerType === 'mouse') move(e.clientX, e.clientY); });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse') end(); });
  pile.addEventListener('click', e => { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  pile.addEventListener('dragstart', e => e.preventDefault());
  // touch: press and hold a file for a moment, then drag; a quick swipe still scrolls the page
  let hold = null;
  pile.addEventListener('touchstart', e => {
    const f = e.target.closest('.file'); if (!f || e.touches.length > 1) return;
    const t = e.touches[0];
    hold = { f, x: t.clientX, y: t.clientY, timer: setTimeout(() => { start(f, hold.x, hold.y); drag.moved = false; f.classList.add('lift'); if (navigator.vibrate) navigator.vibrate(12); }, 280) };
  }, { passive: true });
  pile.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (drag) { e.preventDefault(); move(t.clientX, t.clientY); return; }
    if (hold && Math.hypot(t.clientX - hold.x, t.clientY - hold.y) > 8) { clearTimeout(hold.timer); hold = null; }
  }, { passive: false });
  const touchEnd = () => { if (hold) { clearTimeout(hold.timer); hold.f.classList.remove('lift'); hold = null; } end(); };
  pile.addEventListener('touchend', touchEnd);
  pile.addEventListener('touchcancel', touchEnd);
  pile.addEventListener('contextmenu', e => { if (e.target.closest('.file')) e.preventDefault(); });
  // scrolling the desk out of view sends everything home
  new IntersectionObserver(es => { if (!es[0].isIntersecting) homeAll(); }).observe(pile);
  let lastY = scrollY;
  addEventListener('scroll', () => { if (Math.abs(scrollY - lastY) > innerHeight * 0.5) { lastY = scrollY; if (!drag) homeAll(); } }, { passive: true });
  addEventListener('scrollend', () => { lastY = scrollY; });

  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.getAttribute('aria-selected') === 'true') return;
    $$('button', tabs).forEach(x => x.setAttribute('aria-selected', x === b));
    cat = b.dataset.c;
    homeAll();
    // shuffle: files lift and fly to their new spots
    layout(true);
    glitch($('#archive .sec-t'));
  });
  pile.addEventListener('mouseover', e => pile.classList.toggle('has-hover', !!e.target.closest('.file')));
  pile.addEventListener('mouseleave', () => pile.classList.remove('has-hover'));
  // first deal: files start stacked in the middle, then spread out when the section comes into view
  const deal = () => {
    const cw = pile.clientWidth, fw = files[0].offsetWidth;
    files.forEach((f, i) => { f.style.setProperty('--x', ((cw - fw) / 2) + 'px'); f.style.setProperty('--y', (i * 2) + 'px'); f.style.setProperty('--r', (rand(f.dataset.id, 'q') * 14).toFixed(1) + 'deg'); });
  };
  if (RM) layout(false);
  else {
    deal();
    const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(() => layout(true), 120); } }, { threshold: 0.12 });
    o.observe(pile);
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => layout(false), 150); });
})();

/* ---------- ticker bands ---------- */
$$('.band-in').forEach((el, k) => {
  const words = k === 0
    ? ['Xuanke Han', 'Artist & Designer', 'New York', 'Interactive media', 'Games', 'Printmaking', 'Photography']
    : ['Archive sealed', 'Incoming transmission', 'Decrypting', 'Stay connected', 'Signal stable'];
  const one = words.map(w => `<span>${esc(w)}<i></i></span>`).join('') + `<span><em>${new Date().getFullYear()} // XH_OS</em><i></i></span>`;
  el.innerHTML = one.repeat(4) + one.repeat(4);
});

/* ---------- reveal ---------- */
const rvObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.sec-head, .jr, .mani-box, .dos-l > *, .dos-r > *, .cm-grid').forEach(el => { el.classList.add('rv'); rvObs.observe(el); });

/* ---------- manifesto ---------- */
(function manifesto() {
  const wave = $('.wave');
  wave.innerHTML = Array.from({ length: 72 }, (_, i) => `<i style="--h:${(0.15 + Math.abs(Math.sin(i * 0.37)) * 0.6 + Math.random() * 0.25).toFixed(2)};--d:${(-Math.random() * 1.2).toFixed(2)}s"></i>`).join('');
  $('.mani-hash').textContent = 'SHA ' + Array.from({ length: 4 }, () => Math.floor(Math.random() * 65536).toString(16).toUpperCase().padStart(4, '0')).join(' ');
  const t = $('.mani-t'), text = t.textContent;
  if (RM) return;
  t.style.minHeight = t.offsetHeight + 'px';
  t.textContent = '';
  const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); scramble(t, text, 2200); } }, { threshold: 0.35 });
  o.observe(t);
})();

/* ---------- dossier ---------- */
(function dossier() {
  $('.attrs').innerHTML = (S.skills || []).map(s => `<div class="attr"><h4>${esc(s.title)}</h4><div class="chips">${String(s.text || '').split(/\s*[,，、]\s*/).filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`).join('');
  $('.log').innerHTML = (S.jobs || []).map((j, i) => `<div class="lg${i === 0 ? ' open' : ''}">
    <button class="lg-h" type="button" aria-expanded="${i === 0}"><span class="mono">${esc(j.date)}</span><span><b>${esc(j.org)}</b><small>${esc(j.role || '')}</small></span><span class="pm" aria-hidden="true"></span></button>
    <div class="lg-b"><div><ul>${(j.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></div></div>`).join('');
  $('.log').addEventListener('click', e => {
    const h = e.target.closest('.lg-h'); if (!h) return;
    const it = h.parentNode, on = !it.classList.contains('open');
    it.classList.toggle('open', on); h.setAttribute('aria-expanded', on);
  });
  $('.ints').innerHTML = (S.interests || []).map(x => `<li><b>${esc(x.title)}</b><span>${esc(x.text)}</span></li>`).join('');
  $('.edu-list').innerHTML = (S.education || []).map(x => `<div class="edu"><span class="mono">${esc(x.date)}</span><b>${esc(x.school)}</b><p>${esc(x.detail || '')}</p></div>`).join('');
})();

/* ---------- comms ---------- */
(function comms() {
  const mail = S.email || '';
  const m = $('.call-mail'); m.textContent = mail; m.href = 'mailto:' + mail;
  $('.call-send').href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Hello Xuanke');
  const li = $('.cm-li'), lu = String(S.linkedin || '').trim();
  if (li && lu) { li.href = /^https?:\/\//.test(lu) ? lu : 'https://' + lu; li.textContent = li.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''); }
  const tel = $('.cm-tel'); tel.textContent = S.phone || ''; tel.href = 'tel:' + String(S.phone || '').replace(/[^\d+]/g, '');
  const cp = $('.call-copy');
  cp.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail); $('span', cp).textContent = 'Copied'; }
    catch (e) { $('span', cp).textContent = 'Press Ctrl+C'; const r = document.createRange(); r.selectNodeContents(m); getSelection().removeAllRanges(); getSelection().addRange(r); }
    setTimeout(() => { $('span', cp).textContent = 'Copy address'; }, 1800);
  });
})();

/* ---------- case viewer ---------- */
const C = { el: $('.case') };
let current = null, openedHere = false, lbList = [], lbI = 0;
function go(id) { if (byId[id]) { openedHere = true; location.hash = 'work-' + id; } }

// the header shows only the title, so the gallery starts with the cover unless it is already among the images
const galleryOf = w => {
  if (w._gal) return w._gal;
  const full = w.cover.replace(/-s\.webp$/, '.webp');
  const has = w.imgs.some(r => r[0] === w.cover || r[0] === full);
  return (w._gal = has ? w.imgs : [[full, undefined], ...w.imgs]);
};
function fillCase(w) {
  const i = W.indexOf(w), next = W[(i + 1) % W.length];
  $('.case-path').textContent = `FILE://${code(w.id)}/${w.title.toUpperCase()}`;
  setGl($('.case-t'), w.title);
  $('.case-meta').innerHTML = [['Category', w.cat], ['Date', w.date], ['Medium', parts(w.medium).join(' / ')], ['Size', w.size], ['Year', w.year]]
    .filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('') + `<div><dt>Access code</dt><dd>${code(w.id)}</dd></div>`;
  $('.case-d').textContent = w.desc;
  $('.case-links').innerHTML = [w.video && `<a class="btn-y" href="${esc(w.video)}" target="_blank" rel="noopener"><span>Watch video</span></a>`,
    w.more && `<a class="btn-o" href="${esc(w.more)}" target="_blank" rel="noopener"><span>Open live project</span></a>`].filter(Boolean).join('');

  // gallery: two portrait images sit side by side, landscapes get the full width
  const rest = galleryOf(w);
  const gal = $('.case-gal');
  $('.case-gal-w').hidden = !rest.length;
  $('.cs-n').textContent = String(rest.length).padStart(2, '0') + ' FILES';
  const build = () => {
    const out = [];
    for (let j = 0; j < rest.length; j++) {
      const [p, ar] = rest[j], nx = rest[j + 1];
      if (ar < 0.95 && nx && nx[1] < 0.95) { out.push([p, '', j], [nx[0], '', j + 1]); j++; }
      else if (ar >= 0.95 && nx && nx[1] >= 0.95 && rest.length - j > 2 && out.length % 3 === 1) { out.push([p, '', j], [nx[0], '', j + 1]); j++; }
      else out.push([p, 'full', j]);
    }
    gal.innerHTML = out.map(([p, cl, j]) => `<figure class="${cl}" data-j="${j}"><img src="${img(p)}" alt="${esc(w.title)}, image ${j + 1}" loading="lazy" decoding="async"><figcaption>IMG_${String(j + 1).padStart(2, '0')}</figcaption></figure>`).join('');
    $$('img', gal).forEach(im => { if (im.complete) im.classList.add('in'); else im.addEventListener('load', () => im.classList.add('in'), { once: true }); });
  };
  const unknown = rest.filter(r => !(r[1] > 0));
  if (unknown.length) {
    gal.innerHTML = '';
    Promise.all(unknown.map(r => new Promise(res => { const m = new Image(); m.onload = () => { r[1] = m.naturalWidth / m.naturalHeight || 1.5; res(); }; m.onerror = () => { r[1] = 1.5; res(); }; m.src = img(r[0]); })))
      .then(() => { if (current === w.id) build(); });
  } else build();

  const bw = $('.case-boards-w');
  bw.hidden = !w.boards.length;
  $('.cs-bn').textContent = String(w.boards.length).padStart(2, '0') + ' PAGES';
  $('.case-boards').innerHTML = w.boards.map((p, j) => `<button type="button" data-j="${j}" aria-label="Open process page ${j + 1}"><img src="${img(p)}" alt="" loading="lazy" decoding="async"><span>P.${String(j + 1).padStart(2, '0')}</span></button>`).join('');

  fillShards(w, next);
  C.el.setAttribute('aria-label', w.title);
}

function openCase(id) {
  const w = byId[id]; if (!w) return;
  const was = !C.el.hidden;
  current = id;
  fillCase(w);
  C.el.hidden = false;
  C.el.scrollTop = 0;
  document.body.classList.add('case-open');
  setMenu(false);
  if (!RM) { C.el.classList.remove('opening'); void C.el.offsetWidth; C.el.classList.add('opening'); }
  setTimeout(() => glitch($('.case-t')), was ? 100 : 420);
  watchGl();
  $('.case-x').focus({ preventScroll: true });
}
function closeCase() {
  if (C.el.hidden) return;
  current = null;
  C.el.hidden = true;
  C.el.classList.remove('opening');
  document.body.classList.remove('case-open');
  closeLb();
}
function requestClose() {
  if (openedHere && history.length > 1) { openedHere = false; history.back(); }
  else { history.replaceState(null, '', location.pathname + location.search); closeCase(); }
}
function route() {
  const m = location.hash.match(/^#work-([a-z0-9-]+)$/);
  if (m && byId[m[1]]) openCase(m[1]);
  else { const y = scrollY; closeCase(); if (!location.hash) scrollTo(0, y); }
}
addEventListener('hashchange', route);
$('.case-x').addEventListener('click', requestClose);
/* ---------- next job: a rack of data shards ----------
   Every work is a shard standing in the rack. The next job's shard sticks out and its briefing shows by default;
   hovering any shard pulls it up and swaps the briefing to it. Clicking a shard slots it in and opens that work. */
const SH = { rack: $('.sh-rack'), card: $('.sh-card'), wrap: $('.sh-wrap') };
const CAT_HUE = {};
CATS.forEach((c, i) => { CAT_HUE[c] = ['var(--red)', 'var(--cyan)', 'var(--yel)', '#ff7ad9', '#9dff6a', '#8f8cff', '#ffa24c'][i % 7]; });
SH.rack.innerHTML = W.map((w, i) => `<button class="shard" type="button" data-id="${w.id}" style="--hue:${CAT_HUE[w.cat]};--i:${i}" aria-label="${esc(w.title)}">
  <span class="sd-top mono"><span>${String(i + 1).padStart(2, '0')}</span><i class="sd-led"></i></span>
  <span class="sd-body"><span class="sd-die"></span><span class="sd-name">${esc(w.title)}</span><span class="sd-code mono">${ACC[w.id][0]}.${ACC[w.id][1]}<br>${ACC[w.id][2]}</span></span>
  <span class="sd-pins"></span></button>`).join('');
const shards = $$('.shard', SH.rack);
$('.sh-cnt').textContent = String(W.length).padStart(2, '0');
let shNext = null, shCur = null;
function brief(w, isNext) {
  const c = SH.card;
  c.style.setProperty('--hue', CAT_HUE[w.cat]);
  $('.sh-lbl', c).textContent = isNext ? 'Next job' : w.id === shCur ? 'Current job' : 'Shard data';
  $('.sh-code', c).textContent = code(w.id);
  const im = $('.sh-img img', c); im.src = img(w.cover, true); im.alt = '';
  scramble($('.sh-t', c), w.title.toUpperCase(), 380);
  $('.sh-meta', c).textContent = `${w.cat} // ${w.date}`;
  $('.sh-d', c).textContent = w.desc;
  $('.sh-go', c).textContent = w.id === shCur ? 'You are here' : 'Click the shard to jack in';
  // dock the briefing next to its shard
  const b = shards.find(s => s.dataset.id === w.id);
  const wr = SH.wrap.getBoundingClientRect(), br = b.getBoundingClientRect(), cw = c.offsetWidth;
  if (!isMobile()) {
    const gap = 14 * UNIT();
    let x = br.right - wr.left + gap;
    if (x + cw > wr.width) x = br.left - wr.left - cw - gap;
    c.style.setProperty('--cx', Math.max(0, x) + 'px');
  }
  c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
}
function fillShards(w, next) {
  shCur = w.id; shNext = next.id;
  shards.forEach(s => { s.classList.toggle('cur', s.dataset.id === w.id); s.classList.toggle('nxt', s.dataset.id === next.id); s.classList.remove('up'); });
  $('.sh-n').textContent = `${String(W.indexOf(w) + 1).padStart(2, '0')} / ${String(W.length).padStart(2, '0')}`;
  requestAnimationFrame(() => brief(next, true));
}
let shHover = null;
SH.rack.addEventListener('mouseover', e => {
  const s = e.target.closest('.shard'); if (!s || s === shHover) return;
  shHover = s; shards.forEach(x => x.classList.toggle('up', x === s));
  brief(byId[s.dataset.id], s.dataset.id === shNext);
});
SH.rack.addEventListener('mouseleave', () => { shHover = null; shards.forEach(x => x.classList.remove('up')); brief(byId[shNext], true); });
SH.rack.addEventListener('click', e => {
  const s = e.target.closest('.shard'); if (!s || s.dataset.id === shCur) return;
  if (isMobile() && !s.classList.contains('up')) { shards.forEach(x => x.classList.toggle('up', x === s)); brief(byId[s.dataset.id], s.dataset.id === shNext); return; }
  s.classList.add('slot');
  setTimeout(() => { s.classList.remove('slot'); history.replaceState(null, '', '#work-' + s.dataset.id); openCase(s.dataset.id); }, RM ? 0 : 420);
});

/* ---------- lightbox ---------- */
const LB = $('.lb');
function openLb(list, i) { lbList = list; LB.hidden = false; showLb(i); }
function showLb(i) {
  lbI = (i + lbList.length) % lbList.length;
  $('.lb-img').src = img(lbList[lbI]);
  $('.lb-n').textContent = `IMG ${String(lbI + 1).padStart(2, '0')} / ${String(lbList.length).padStart(2, '0')}`;
  $('.lb-prev').hidden = $('.lb-next').hidden = lbList.length < 2;
}
function closeLb() { LB.hidden = true; }
$('.case-gal').addEventListener('click', e => { const f = e.target.closest('figure'); if (!f) return; const w = byId[current]; openLb(galleryOf(w).map(r => r[0]), +f.dataset.j); });
$('.case-boards').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; openLb(byId[current].boards, +b.dataset.j); });
$('.lb-x').addEventListener('click', closeLb);
LB.addEventListener('click', e => { if (e.target === LB) closeLb(); });
$('.lb-prev').addEventListener('click', () => showLb(lbI - 1));
$('.lb-next').addEventListener('click', () => showLb(lbI + 1));
let tx = null;
LB.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
LB.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50 && lbList.length > 1) showLb(lbI + (dx < 0 ? 1 : -1)); tx = null; });

addEventListener('keydown', e => {
  if (!LB.hidden) {
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') showLb(lbI - 1);
    else if (e.key === 'ArrowRight') showLb(lbI + 1);
    return;
  }
  if (e.key === 'Escape') { if (!C.el.hidden) requestClose(); else setMenu(false); }
});

route();
}
