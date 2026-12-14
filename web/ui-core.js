/* Plates 84 — UI core: rendering, sheets, overlays, feedback, timers. */
(function (G) {
  'use strict';
  const D = G.PLAN, E = G.ENG, R = G.Rig;
  /* tab: today | plan | train | food | progress (plan is a view of its own, reached from Today) */
  const U = G.U = { tab: 'today', dayN: null, sub: { food: 'today', progress: 'workouts' }, sheets: [], ov: null, A: {}, V: {}, SH: {}, OV: {}, draft: {}, open: {} };
  const $ = U.$ = (s, el) => (el || document).querySelector(s);
  U.$$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const S = U.S = () => E.S();
  U.esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  U.fw = w => { if (w === null || w === undefined || isNaN(w)) return '–'; const r = Math.round(w * 100) / 100; return String(r); };
  U.f1 = x => (x === null || x === undefined || isNaN(x)) ? '–' : (Math.round(x * 10) / 10).toFixed(1);
  U.fmtK = x => Math.round(x).toLocaleString('en-CA');
  U.mmss = s => E.fmtSec(s);
  U.ACC = { red: '#E0483A', blue: '#3A78E6', yellow: '#F5C518', green: '#1F9D58', white: '#ECEFF3' };
  U.ACT = { red: '#fff', blue: '#fff', yellow: '#0B0E13', green: '#fff', white: '#0B0E13' };
  U.MC = { m1: 'var(--m1)', m2: 'var(--m2)', m3: 'var(--m3)', m4: 'var(--m4)', rice: 'var(--rice)', prep: 'var(--prep)' };
  /* A session's plate colour, for badges, dots and thin accents only. Buttons stay the action yellow (--acc). */
  U.accStyle = col => `--sc:${U.ACC[col] || U.ACC.red};--sc-tx:${U.ACT[col] || '#fff'}`;
  U.rigCol = { A: 'a', B: 'b' };

  const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  U.I = {
    today: ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.3"/>'),
    train: ic('<path d="M2.5 9.5v5M5.5 7v10M18.5 7v10M21.5 9.5v5M5.5 12h13"/>'),
    food: ic('<path d="M3 11.5h18a9 8 0 0 1-18 0zM8.5 8c0-1.6 1.2-2 1.2-3.6M12.5 8c0-1.6 1.2-2 1.2-3.6"/>'),
    progress: ic('<path d="M3.5 20.5h17M5.5 16l4.5-5 3.5 3 6-7.5"/><path d="M15.5 6.5h4v4"/>'),
    gear: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    info: ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>'),
    cal: ic('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    search: ic('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
    back: ic('<path d="M19 12H5.5M11 6l-6 6 6 6"/>'),
    x: ic('<path d="M6 6l12 12M18 6 6 18"/>'),
    chev: '<svg class="chev" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    left: ic('<path d="m15 6-6 6 6 6"/>'),
    right: ic('<path d="m9 6 6 6-6 6"/>'),
    timer: ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>'),
    play: ic('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
    swap: ic('<path d="M7 7h12l-3.5-3.5M17 17H5l3.5 3.5"/>'),
    check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    pin: ic('<path d="M9 3.5h6l-1 6 3.5 3.5h-11L10 9.5zM12 13v7.5"/>'),
    yt: '<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  };

  /* ---------- feedback ---------- */
  let actx = null;
  function tone(seq) {
    if (!S().sound) return;
    try {
      actx = actx || new (G.AudioContext || G.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t0 = actx.currentTime + 0.01;
      seq.forEach(([f, d, at, type, vol]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + at);
        g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d);
        o.connect(g); g.connect(actx.destination); o.start(t0 + at); o.stop(t0 + at + d + 0.03);
      });
    } catch (e) { /* audio unavailable */ }
  }
  U.sfx = {
    clink: () => tone([[1568, 0.16, 0, 'triangle', 0.16], [2637, 0.2, 0.025, 'sine', 0.06]]),
    done: () => tone([[784, 0.13, 0, 'triangle', 0.2], [988, 0.13, 0.11, 'triangle', 0.2], [1319, 0.34, 0.22, 'triangle', 0.22]]),
    alarm: () => tone([[880, 0.16, 0, 'square', 0.1], [880, 0.16, 0.26, 'square', 0.1], [1175, 0.4, 0.52, 'square', 0.12]]),
    level: () => tone([[523, 0.12, 0, 'triangle', 0.2], [659, 0.12, 0.1, 'triangle', 0.2], [784, 0.12, 0.2, 'triangle', 0.2], [1047, 0.45, 0.3, 'triangle', 0.22]]),
  };
  U.buzz = pat => {
    if (!S().haptics) return;
    try {
      if (G.Android && G.Android.vibrate) G.Android.vibrate(String(pat));
      else if (navigator.vibrate) navigator.vibrate(String(pat).split(',').map(Number));
    } catch (e) { /* no vibration */ }
  };
  /* Snackbar: one line of feedback above the tab bar, with an optional action such as Undo.
     A new snack with an action replaces the one showing; a plain message waits for an action snack to end. */
  let snT = 0, snCur = null, snNext = null;
  const snackBottom = () => {
    const els = U.ov ? U.$$('#overlay-root .ov-foot, #overlay-root .rest.in') : [$('#nav'), $('#livebar')];
    let top = innerHeight;
    els.forEach(el => { if (!el || el.classList.contains('hide')) return; const r = el.getBoundingClientRect(); if (r.height) top = Math.min(top, r.top); });
    return Math.max(12, innerHeight - top + 10);
  };
  function snackShow(msg, o) {
    const el = $('#snack'), a = el.querySelector('.sn-a');
    snCur = { action: o.action || '', run: o.run || null };
    el.querySelector('.sn-t').textContent = msg;
    a.textContent = snCur.action; a.classList.toggle('hide', !snCur.action);
    el.style.bottom = snackBottom() + 'px';
    el.classList.add('in');
    clearTimeout(snT); snT = setTimeout(snackEnd, o.ms || (snCur.action ? 4000 : 2600));
  }
  function snackEnd() {
    clearTimeout(snT); snCur = null;
    $('#snack').classList.remove('in');
    if (snNext) { const m = snNext; snNext = null; snT = setTimeout(() => snackShow(m, {}), 220); }
  }
  U.snack = (msg, o) => {
    o = o || {};
    if (!o.action && snCur && snCur.action) { snNext = msg; return; }
    snackShow(msg, o);
  };
  U.toast = msg => U.snack(msg);
  U.A.snackAct = () => { const c = snCur, f = c && c.run; if (c) c.run = null; snackEnd(); if (f) f(); };

  /* Collapsible sections that stay open or closed across re-renders. */
  U.det = (key, title, body, sub) => `<details class="dt" data-k="${key}"${U.open[key] ? ' open' : ''}><summary><span class="grow"><b class="dt-t">${title}</b>${sub ? `<span class="dt-s">${sub}</span>` : ''}</span>${U.I.chev}</summary><div class="dt-b">${body}</div></details>`;
  U.seg = (t, opts) => `<div class="seg" role="tablist">${opts.map(([v, l]) => `<button class="${U.sub[t] === v ? 'on' : ''}" data-a="sub" data-t="${t}" data-v="${v}" role="tab" aria-selected="${U.sub[t] === v}">${l}</button>`).join('')}</div>`;
  U.when = n => (n === G.ENG.todayN() ? `Today, Day ${n}` : `Day ${n}, ${G.ENG.fmtDate(n, true)}`);
  U.L = U.L || {};
  document.addEventListener('toggle', e => { const d = e.target; if (d && d.matches && d.matches('details.dt[data-k]')) U.open[d.dataset.k] = d.open; }, true);
  U.confetti = () => {
    if (G.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = $('#fx'), x = c.getContext('2d'), dpr = G.devicePixelRatio || 1;
    const W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr;
    const cols = ['#E5412D', '#3F7FEA', '#F2C200', '#1FA463', '#EEF1F5'];
    const P = Array.from({ length: 120 }, () => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.25, y: H * 0.42, vx: (Math.random() - 0.5) * W * 0.02, vy: -Math.random() * H * 0.022 - H * 0.006,
      r: (5 + Math.random() * 7) * dpr, c: cols[Math.floor(Math.random() * 5)], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, sq: Math.random() < 0.35 }));
    const t0 = performance.now();
    (function f(now) {
      const t = now - t0; x.clearRect(0, 0, W, H);
      P.forEach(p => {
        p.vy += H * 0.00055; p.x += p.vx; p.y += p.vy; p.a += p.va;
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - t / 1700); x.fillStyle = p.c;
        if (p.sq) x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        else { x.beginPath(); x.ellipse(0, 0, p.r * 0.6, p.r * 0.6 * Math.abs(Math.cos(p.a)) + 1, 0, 0, 7); x.fill(); x.globalAlpha *= 0.5; x.fillStyle = '#0B111B'; x.beginPath(); x.arc(0, 0, p.r * 0.16, 0, 7); x.fill(); }
        x.restore();
      });
      if (t < 1800) requestAnimationFrame(f); else x.clearRect(0, 0, W, H);
    })(t0);
  };
  U.keepAwake = on => { try { if (G.Android && G.Android.keepAwake) G.Android.keepAwake(!!(on && S().awake)); } catch (e) { /* ignore */ } };

  /* ---------- rendering ---------- */
  U.mountRigs = root => {
    U.$$('[data-rig]', root).forEach(el => {
      if (el._rig && el._rig.ex && el._rig.ex.id === el.dataset.rig) return;
      const fps = el.dataset.fps ? Math.min(20, +el.dataset.fps) : 30;
      const opt = { col: el.dataset.col || 'a', fps, phase: +(el.dataset.ph || 0) };
      if (el.dataset.still) opt.play = false;
      const inst = R.mount(el, el.dataset.rig, opt);
      if (inst && !inst.playing) {
        const tn = el.parentElement && el.parentElement.querySelector('.tapnote');
        if (tn) tn.textContent = 'Paused, tap to play';
      }
    });
  };
  U.syncRigRoot = () => {
    if (!R.setActiveRoot) return;
    if (U.sheets.length && (!U.ov || U.sheetOverOv)) R.setActiveRoot($('#sheet-root'));
    else if (U.ov) R.setActiveRoot($('#overlay-root'));
    else R.setActiveRoot(null);
  };
  /* still: draw the figure paused; tapping it still plays it. */
  U.rig = (id, col, cls, fps, still) => `<div class="${cls || ''}" data-rig="${id}" data-col="${col || 'a'}"${fps ? ` data-fps="${fps}"` : ''}${still ? ' data-still="1"' : ''}></div>`;
  U.render = keep => {
    const m = $('#main'), st = m.scrollTop;
    if (R.unmountAll) R.unmountAll(m);
    m.innerHTML = (U.V[U.tab] || U.V.today)();
    m.scrollTop = keep ? st : 0;
    U.renderNav();
    U.mountRigs(m);
    U.syncRigRoot();
  };
  U.refresh = () => {
    U.render(true);
    if (U.sheets.length) U.renderSheet(true);
    if (U.ov) U.renderOv(true);
    U.checkRewards();
  };
  U.renderNav = () => {
    const tabs = [['today', 'Today'], ['train', 'Train'], ['food', 'Food'], ['progress', 'Progress']];
    const cur = U.tab === 'plan' ? 'today' : U.tab;
    $('#nav').innerHTML = tabs.map(([k, l]) => `<button class="${cur === k ? 'on' : ''}" data-a="tab" data-v="${k}" aria-label="${l}"${cur === k ? ' aria-current="page"' : ''}><i>${U.I[k]}</i><span>${l}</span></button>`).join('');
  };

  /* sheets */
  U.openSheet = (name, arg) => {
    if (U.ov && !U.sheets.length) { U.sheetOverOv = true; document.body.classList.add('sh-over'); }
    U.sheets.push({ name, arg }); U.renderSheet(false);
  };
  U.closeSheet = () => {
    const root = $('#sheet-root'), sh = root.querySelector('.sheet'), sc = root.querySelector('.scrim');
    U.sheets.pop();
    if (U.sheets.length) { U.renderSheet(false, true); return; }
    U.sheetOverOv = false; document.body.classList.remove('sh-over');
    U.syncRigRoot();
    if (sh) { sh.classList.remove('in'); sc.classList.remove('in'); setTimeout(() => { if (!U.sheets.length) { if (R.unmountAll) R.unmountAll(root); root.innerHTML = ''; } }, 280); }
  };
  U.renderSheet = (keep, instant) => {
    const s = U.sheets[U.sheets.length - 1], root = $('#sheet-root');
    if (!s) { if (R.unmountAll) R.unmountAll(root); root.innerHTML = ''; U.syncRigRoot(); return; }
    const v = U.SH[s.name](s.arg);
    let sh = root.querySelector('.sheet');
    if (sh && keep) {
      const b = sh.querySelector('.sh-body'), st = b.scrollTop;
      if (R.unmountAll) R.unmountAll(b);
      sh.querySelector('.sh-head h2').innerHTML = v.title; b.innerHTML = v.body; b.scrollTop = st;
    } else {
      if (R.unmountAll) R.unmountAll(root);
      root.innerHTML = `<div class="scrim" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true" style="${v.style || ''}"><div class="grab"></div><div class="sh-head"><h2>${v.title}</h2><button class="x" data-a="closeSheet" aria-label="Close">${U.I.x}</button></div><div class="sh-body">${v.body}</div></div>`;
      sh = root.querySelector('.sheet');
      const sc = root.querySelector('.scrim');
      if (instant) { sh.classList.add('in'); sc.classList.add('in'); }
      else { void sh.offsetHeight; requestAnimationFrame(() => { sh.classList.add('in'); sc.classList.add('in'); }); }
      dragClose(sh);
    }
    U.mountRigs(root);
    U.syncRigRoot();
  };
  function dragClose(sh) {
    let y0 = null, dy = 0;
    const head = sh.querySelector('.grab'), hd = sh.querySelector('.sh-head');
    const start = e => { y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none'; };
    const move = e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; };
    const end = () => { if (y0 === null) return; sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) U.closeSheet(); y0 = null; };
    [head, hd].forEach(el => { el.addEventListener('touchstart', start, { passive: true }); el.addEventListener('touchmove', move, { passive: true }); el.addEventListener('touchend', end); });
  }
  /* overlays */
  U.openOv = (name, arg, st) => { U.ov = { name, arg, st: st || {} }; document.body.classList.add('ov-open'); U.renderOv(false); if (U.OV[name].awake) U.keepAwake(true); U.syncTicker(); };
  U.closeOv = () => {
    const root = $('#overlay-root'), o = root.querySelector('.ov');
    if (U.ov && U.OV[U.ov.name].onClose) U.OV[U.ov.name].onClose(U.ov);
    U.ov = null; U.keepAwake(false); document.body.classList.remove('ov-open');
    U.syncRigRoot();
    if (o) { o.classList.remove('in'); setTimeout(() => { if (!U.ov) { if (R.unmountAll) R.unmountAll(root); root.innerHTML = ''; } }, 260); }
    U.refresh();
    U.syncTicker();
  };
  U.renderOv = keep => {
    const root = $('#overlay-root');
    if (!U.ov) { if (R.unmountAll) R.unmountAll(root); root.innerHTML = ''; U.syncRigRoot(); return; }
    const v = U.OV[U.ov.name].render(U.ov);
    let o = root.querySelector('.ov');
    if (o && keep && o.dataset.name === U.ov.name) {
      const b = o.querySelector('.ov-body'), st = b ? b.scrollTop : 0;
      if (R.unmountAll && b) R.unmountAll(b);
      o.setAttribute('style', v.style || '');
      o.querySelector('.ov-head').innerHTML = v.head;
      if (b) { b.innerHTML = v.body; b.scrollTop = U.ov.resetScroll ? 0 : st; }
      const f = o.querySelector('.ov-foot'); if (f) { f.innerHTML = v.foot || ''; f.classList.toggle('hide', !v.foot); }
      const ex = o.querySelector('.ov-extra'); if (ex) ex.innerHTML = v.extra || '';
      U.ov.resetScroll = false;
    } else {
      if (R.unmountAll) R.unmountAll(root);
      root.innerHTML = `<div class="ov" data-name="${U.ov.name}" style="${v.style || ''}" role="dialog" aria-modal="true"><div class="ov-head">${v.head}</div><div class="ov-body">${v.body}</div><div class="ov-foot${v.foot ? '' : ' hide'}">${v.foot || ''}</div><div class="ov-extra">${v.extra || ''}</div></div>`;
      o = root.querySelector('.ov'); void o.offsetHeight;
      requestAnimationFrame(() => o.classList.add('in'));
    }
    U.mountRigs(root);
    U.syncRigRoot();
    if (U.OV[U.ov.name].after) U.OV[U.ov.name].after(U.ov, root);
    U.syncTicker();
  };
  U.ovHead = (title, sub, right) => `<button class="x" data-a="closeOv" aria-label="Close">${U.I.x}</button><div class="ttl"><b>${title}</b><span>${sub || ''}</span></div>${right || ''}`;

  /* line chart: weight, waist, lifts */
  U.lineChart = (pts, o) => {
    o = o || {}; const W = 320, H = o.h || 150, pl = 30, pr = 8, pt = 10, pb = 20;
    if (!pts.length) return '<div class="empty">No data yet.</div>';
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]).concat(o.goal !== undefined ? [o.goal] : []).concat(o.extra || []);
    let x0 = o.x0 || Math.min.apply(null, xs), x1 = o.x1 || Math.max.apply(null, xs); if (x1 === x0) x1 = x0 + 1;
    let y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys); const padY = Math.max(0.5, (y1 - y0) * 0.15); y0 -= padY; y1 += padY;
    const X = x => pl + (x - x0) / (x1 - x0) * (W - pl - pr), Y = y => pt + (1 - (y - y0) / (y1 - y0)) * (H - pt - pb);
    let s = `<svg viewBox="0 0 ${W} ${H}">`;
    for (let i = 0; i <= 3; i++) { const v = y0 + (y1 - y0) * i / 3; s += `<line class="ax" x1="${pl}" x2="${W - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="lbl" x="${pl - 4}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end">${(Math.round(v * 10) / 10).toFixed(o.dec === 0 ? 0 : 1)}</text>`; }
    s += `<text class="lbl" x="${pl}" y="${H - 4}">Day ${x0}</text><text class="lbl" x="${W - pr}" y="${H - 4}" text-anchor="end">Day ${x1}</text>`;
    if (o.goal !== undefined) s += `<line class="goal" x1="${pl}" x2="${W - pr}" y1="${Y(o.goal).toFixed(1)}" y2="${Y(o.goal).toFixed(1)}"/><text class="goaltx" x="${W - pr}" y="${(Y(o.goal) - 4).toFixed(1)}" text-anchor="end">${o.goalLab || ''}</text>`;
    if (o.dots) s += pts.map(p => `<circle class="pt" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="2.6"/>`).join('');
    const line = o.avg || pts;
    if (line.length > 1) s += `<path class="${o.avg ? 'avg' : 'ln2'}" d="${line.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ')}"/>`;
    if (!o.dots && !o.avg) s += pts.map(p => `<circle class="pt2" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3"/>`).join('');
    return `<div class="chart" style="${o.col ? `--c:${o.col}` : ''}">${s}</svg></div>`;
  };

  /* pickers (0–10 etc.) */
  U.pick = (title, values, cur, cb) => {
    const el = document.createElement('div');
    el.className = 'pick';
    el.innerHTML = `<div class="pp"><div class="row-flex"><b class="grow">${title}</b><button class="x" data-pk="x">${U.I.x}</button></div><div class="grid11">${values.map(v => `<button data-pk="${v}" class="${String(v) === String(cur) ? 'on' : ''}">${v}</button>`).join('')}</div></div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-pk]');
      if (e.target === el || (b && b.dataset.pk === 'x')) { el.remove(); U.pickEl = null; return; }
      if (b) { el.remove(); U.pickEl = null; cb(b.dataset.pk); }
    });
    document.body.appendChild(el); U.pickEl = el;
  };
  U.confirm = (title, text, yes, no, cb) => {
    const el = document.createElement('div');
    el.className = 'pick';
    el.innerHTML = `<div class="pp"><b class="h2">${title}</b><p class="tx2 sm" style="margin-top:8px">${text}</p><div class="row-flex" style="margin-top:16px"><button class="btn grow" data-pk="0">${no || 'Cancel'}</button><button class="btn pri grow" data-pk="1">${yes}</button></div></div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-pk]');
      if (e.target === el || b) { el.remove(); U.pickEl = null; if (b && b.dataset.pk === '1') cb(); }
    });
    document.body.appendChild(el); U.pickEl = el;
  };

  /* ---------- rewards ---------- */
  let lastLevel = null;
  U.checkRewards = () => {
    const sum = E.summary();
    const lv = E.level(sum.xp).i;
    if (lastLevel !== null && lv > lastLevel) { U.sfx.level(); U.confetti(); U.toast(`Level up: the bar is now ${D.LEVELS[lv][0]} kg`); }
    lastLevel = lv;
    const t = E.todayN();
    if (t >= 1 && t <= 84) {
      const pct = E.score(t).pct;
      if (U.lastPctDay === t && U.lastPct !== undefined && pct > U.lastPct) {
        if (U.lastPct < 1 && pct >= 1) { setTimeout(() => { U.confetti(); U.sfx.level(); U.toast(`Full plate: every box on Day ${t} ticked`); }, 200); }
        else if (U.lastPct < 0.8 && pct >= 0.8) { U.sfx.done(); U.toast(`Day ${t} locked in. Streak: ${sum.streak} day${sum.streak === 1 ? '' : 's'}`); }
      }
      U.lastPctDay = t;
      U.lastPct = pct;
    }
    const fresh = E.newBadges(sum);
    if (fresh.length) {
      const b = D.BADGES.find(x => x.id === fresh[0]);
      setTimeout(() => { U.confetti(); U.sfx.level(); U.openSheet('badge', b.id); }, 350);
    }
  };

  /* ---------- timers ---------- */
  let tickId = 0;
  const needsTick = () => {
    if (document.hidden) return false;
    if ((S().timers || []).length > 0) return true;
    if (!U.ov) return !!E.liveSession();
    if (U.ov.name === 'gym') { const L = S().log[U.ov.arg && U.ov.arg.n]; return !!(L && L.gym && L.gym.start && !L.gym.done); }
    if (U.ov.name === 'cook') { const L = S().log[U.ov.arg && U.ov.arg.n]; return !!(L && L.cook && L.cook.start); }
    if (U.ov.name === 'mob') return !!(U.ov.st && U.ov.st.end);
    return false;
  };
  U.syncTicker = () => {
    U.renderLive(Date.now());
    if (needsTick()) { if (!tickId) tickId = setInterval(U.tick, 250); }
    else if (tickId) { clearInterval(tickId); tickId = 0; }
  };
  U.isTicking = () => !!tickId;
  U.startTimer = (label, secs, kind) => { E.addTimer(label, secs, kind); U.buzz(20); U.toast(`${label}: ${U.mmss(secs)} timer started`); U.tick(true); U.syncTicker(); };
  /* ---------- live-session bar: a started workout or cook day stays one tap away on every tab ---------- */
  let lastLive = '';
  U.liveNow = () => (U.ov ? null : E.liveSession());
  U.renderLive = now => {
    const bar = $('#livebar'); if (!bar) return null;
    const ls = U.liveNow();
    if (!ls) { if (lastLive) { bar.classList.add('hide'); bar.innerHTML = ''; lastLive = ''; } return null; }
    const s = ls.n ? E.session(ls.n) : null, col = ls.kind === 'cook' ? 'white' : (s && s.col) || 'red';
    const name = ls.kind === 'cook' ? (ls.n ? `Cook day, Day ${ls.n}` : 'Starter batch') : `${s.name}, Day ${ls.n}`;
    const r = ls.kind === 'gym' ? E.getRestTimer(now) : null, left = r ? Math.ceil((r.end - now) / 1000) : 0;
    const sub = r ? (left > 0 ? `Rest <b class="num">${U.mmss(left)}</b>` : '<b>Rest over, go</b>') : `<span class="num">${U.mmss(Math.max(0, (now - ls.start) / 1000))}</span> elapsed`;
    const html = `<span class="lb-dot" style="background:${U.ACC[col]}"></span><span class="grow"><b>${U.esc(name)}</b><span class="xs mu lb-sub">${sub}</span></span><span class="lb-go">Resume${U.I.right}</span>`;
    if (html !== lastLive) {
      bar.innerHTML = html; bar.setAttribute('aria-label', `Resume ${name}`);
      bar.classList.toggle('over', !!r && left <= 0); bar.classList.remove('hide'); lastLive = html;
    }
    return ls;
  };
  U.A.resumeLive = () => {
    const ls = E.liveSession(); if (!ls) return;
    U.buzz(10);
    U.openOv(ls.kind, { n: ls.n });
  };
  let lastPill = '';
  U.tick = force => {
    const now = Date.now();
    const timers = E.timers(now) || [];
    timers.forEach(t => {
      if (!t.fired && t.end <= now) {
        t.fired = true; t.firedAt = now; E.save();
        U.sfx.alarm(); U.buzz(t.kind === 'rest' ? '300,120,300,120,500' : '400,150,400,150,600');
        if (!(t.kind === 'rest' && U.ov && U.ov.name === 'gym')) U.toast(`${t.label}: time’s up`);
      }
    });
    const act = timers.filter(t => !t.fired || (t.firedAt || t.end) > now - 20000).sort((a, b) => a.end - b.end);
    const pill = $('#tpill');
    const live = U.renderLive(now);
    const showPill = act.filter(t => !(t.kind === 'rest' && ((U.ov && U.ov.name === 'gym') || (live && live.kind === 'gym'))));
    if (showPill.length) {
      const t = showPill[0], left = Math.max(0, Math.ceil((t.end - now) / 1000));
      const html = `${U.I.timer.replace('<svg', '<svg style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2"')}<span>${U.esc(t.label)}</span><span class="num">${left ? U.mmss(left) : 'Done'}</span>${showPill.length > 1 ? `<span class="mu">+${showPill.length - 1}</span>` : ''}`;
      if (html !== lastPill || force) { pill.innerHTML = html; lastPill = html; }
      pill.classList.remove('hide'); pill.classList.toggle('ring', !left);
    } else pill.classList.add('hide');
    if (timers.length) U.$$('[data-cd]').forEach(el => { const left = Math.max(0, Math.ceil((+el.dataset.cd - now) / 1000)); el.textContent = U.mmss(left); });
    if (U.ov) {
      U.$$('[data-el]').forEach(el => { el.textContent = U.mmss(Math.max(0, (now - +el.dataset.el) / 1000)); });
      if (U.OV[U.ov.name].tick) U.OV[U.ov.name].tick(U.ov, now);
    }
    if (!needsTick() && tickId) { clearInterval(tickId); tickId = 0; }
  };

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]');
    if (!el || el.hasAttribute('disabled')) return;
    const fn = U.A[el.dataset.a];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('change', e => {
    const el = e.target.closest('[data-in]');
    if (!el) return;
    const fn = U.A[el.dataset.in];
    if (fn) fn(el, e);
  });
  document.addEventListener('input', e => {
    const el = e.target.closest('[data-live]');
    if (el && U.L && U.L[el.dataset.live]) U.L[el.dataset.live](el, e);
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-a]:not(button)')) { e.preventDefault(); e.target.click(); return; }
    if (e.key === 'Enter' && e.target.matches('input[data-in]')) e.target.blur();
    if (e.key === 'Enter' && e.target.matches('.st-in[data-live="tW"]')) {
      e.preventDefault();
      const reps = e.target.parentElement.querySelector('.st-in[data-live="tR"]');
      if (reps) { reps.focus(); reps.select(); }
    } else if (e.key === 'Enter' && e.target.matches('.st-in[data-live="tR"]')) {
      e.preventDefault();
      const ck = e.target.parentElement.querySelector('.st-ck');
      e.target.blur();
      if (ck && !ck.disabled && !ck.classList.contains('on')) ck.click();
    } else if (e.key === 'Enter' && e.target.matches('textarea[data-live="noteLive"]')) {
      e.preventDefault(); if (U.A.noteDone) U.A.noteDone();
    }
    if (e.key === 'Escape') G.appBack();
  });
  G.appBack = () => {
    if (U.pickEl) { U.pickEl.remove(); U.pickEl = null; return true; }
    if (U.sheets.length && U.sheetOverOv) { U.closeSheet(); return true; }
    if (U.ov) {
      const o = U.OV[U.ov.name];
      if (o.back && o.back(U.ov)) return true;
      U.closeOv(); return true;
    }
    if (U.sheets.length) { U.closeSheet(); return true; }
    if (U.tab !== 'today' || U.dayN !== null) { U.tab = 'today'; U.dayN = null; U.render(); return true; }
    return false;
  };
  /* Swipe a checklist row right to tick it. A mostly vertical drag scrolls the page and never ticks. */
  let rs = null;
  const calm = () => !!(G.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.addEventListener('touchstart', e => {
    rs = null;
    if (e.touches.length !== 1) return;
    const t = e.target, row = t.closest && t.closest('#main .row[data-swipe]');
    if (!row || t.closest('input,button,textarea,.chips')) return;
    rs = { row, x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!rs || calm()) return;
    const c = e.touches[0], dx = c.clientX - rs.x, dy = c.clientY - rs.y, flat = dx > 0 && Math.abs(dy) <= dx / 2;
    rs.row.classList.toggle('sw', flat);
    rs.row.style.transform = flat ? `translateX(${Math.min(dx, 96)}px)` : '';
  }, { passive: true });
  const rowSwipeEnd = e => {
    if (!rs) return;
    const r = rs, c = e.changedTouches && e.changedTouches[0];
    rs = null;
    r.row.classList.remove('sw'); r.row.style.transform = '';
    if (!c || e.type === 'touchcancel') return;
    const dx = c.clientX - r.x, dy = c.clientY - r.y;
    if (dx >= 72 && Math.abs(dy) <= Math.abs(dx) / 2) { U.buzz(10); U.A.chk({ dataset: { n: r.row.dataset.n, k: r.row.dataset.k } }); }
  };
  document.addEventListener('touchend', rowSwipeEnd, { passive: true });
  document.addEventListener('touchcancel', rowSwipeEnd, { passive: true });

  document.addEventListener('visibilitychange', () => { if (document.hidden) { E.saveNow(); U.syncTicker(); } else { U.tick(true); U.refresh(); U.syncTicker(); } });
  G.addEventListener('pagehide', () => E.saveNow());

  U.A.tab = el => { U.tab = el.dataset.v; if (U.tab === 'today') U.dayN = null; U.render(); };
  U.A.closeSheet = () => U.closeSheet();
  U.A.closeOv = () => G.appBack();
  U.A.sheet = el => U.openSheet(el.dataset.v, el.dataset.arg);
  U.A.sub = el => { U.sub[el.dataset.t] = el.dataset.v; U.render(); };
  U.A.timer = el => U.startTimer(el.dataset.l, +el.dataset.s, el.dataset.k);
  U.A.timers = () => U.openSheet('timers');
  U.A.stopTimer = el => { E.dropTimer(el.dataset.id); U.refresh(); U.tick(true); U.syncTicker(); };
  U.A.ext = el => { const url = el.dataset.url; if (G.Android && G.Android.openUrl) G.Android.openUrl(url); else G.open(url, '_blank', 'noopener'); };

  U.init = () => {
    E.load();
    E.syncTimers();
    U.render();
    U.tick(true);
    U.syncTicker();
    if (!S().onboarded) U.openOv('onboard');
    const sum = E.summary();
    lastLevel = E.level(sum.xp).i;
    const t0 = E.todayN();
    if (t0 >= 1 && t0 <= 84) { U.lastPctDay = t0; U.lastPct = E.score(t0).pct; }
    E.newBadges(sum);
    const tp = document.getElementById('tpill');
    tp.addEventListener('click', () => U.openSheet('timers'));
    tp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); U.openSheet('timers'); } });
    const lb = document.getElementById('livebar');
    lb.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); U.A.resumeLive(); } });
  };
})(window);
