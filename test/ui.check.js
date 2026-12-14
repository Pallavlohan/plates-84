/* Plates 84 UI checks. They run inside the built app page (see tools/ui_check.py):
   window.UICHECK(only) -> { pass, fails }, and window.UISHOT[name]() sets up a screen for tools/ui_shots.py.
   A check passes when its function returns true; any other value is shown as the failure detail. */
(function (G) {
  'use strict';
  const U = G.U, E = G.ENG, ENG = G.ENG, PLAN = G.PLAN;
  const T = [];
  const t = (section, name, fn) => T.push({ section, name, fn });
  const SHOTS = G.UISHOT = {};
  const shot = (name, fn) => { SHOTS[name] = fn; };

  /* ---------- helpers ---------- */
  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => Array.from((r || document).querySelectorAll(s));
  const tap = el => {
    if (!el) throw new Error('nothing to tap');
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: G }));
  };
  /* A real touch path: start, two moves, end. The app listens on document, so the events bubble there. */
  const swipe = (el, dx, dy) => {
    if (!el) throw new Error('nothing to swipe');
    const r = el.getBoundingClientRect(), x = r.left + 24, y = r.top + r.height / 2;
    const fire = (type, tx, ty) => {
      const tt = new Touch({ identifier: 7, target: el, clientX: tx, clientY: ty, pageX: tx, pageY: ty });
      const on = type === 'touchend' ? [] : [tt];
      el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: on, targetTouches: on, changedTouches: [tt] }));
    };
    fire('touchstart', x, y); fire('touchmove', x + dx / 2, y + dy / 2); fire('touchmove', x + dx, y + dy); fire('touchend', x + dx, y + dy);
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  /* Close every picker, sheet and overlay at once, without the closing animations. */
  const closeAll = () => {
    const u = U;
    if (u.pickEl) { u.pickEl.remove(); u.pickEl = null; }
    ['#sheet-root', '#overlay-root'].forEach(s => { const r = q(s); if (G.Rig && G.Rig.unmountAll) G.Rig.unmountAll(r); r.innerHTML = ''; });
    u.sheets.length = 0; u.sheetOverOv = false; u.ov = null;
    document.body.classList.remove('sh-over', 'ov-open');
  };
  /* Load the day-30 sample data with today as Day n. Today's own log, check-in and sets are cleared.
     ticks: chk keys to tick on Day n, e.g. { m1: 1 }. */
  const setToday = (n, ticks) => {
    const s = clone(G.FIX30), d = new Date();
    d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (n - 1));
    s.start = E.iso(d); s.onboarded = true; s.timers = [];
    if (s.log) delete s.log[n];
    if (s.checkins) delete s.checkins[n];
    Object.keys(s.hist || {}).forEach(id => { s.hist[id] = s.hist[id].filter(h => h.d !== n); });
    closeAll();
    E.replace(s);
    if (ticks) Object.keys(ticks).forEach(k => E.toggle(n, k, !!ticks[k]));
    const u = U; u.draft = {}; u.dayN = null; u.tab = 'today'; u.render(); u.syncTicker();
  };
  /* A fresh install: default state, onboarding not done. */
  const fresh = () => { closeAll(); E.reset(); const u = U; u.draft = {}; u.dayN = null; u.tab = 'today'; u.render(); };
  /* The first gym day from Day 30 on that is not test day, so the sample history feeds its weights. */
  const gymDay = () => { for (let n = 30; n <= 84; n++) { const k = E.kind(n); if ((k === 'A' || k === 'B') && !E.isTestDay(n)) return n; } return 1; };

  /* ---------- harness ---------- */
  t('harness', 'app booted', () => !!G.U && !!G.ENG && q('#nav').children.length > 0);
  t('harness', 'fixture loads as day 30', () => { setToday(30); return E.todayN() === 30 || E.todayN(); });
  t('harness', 'touch events available', () => typeof G.TouchEvent === 'function' && typeof G.Touch === 'function');

  /* ---------- shell: style system, four tabs, snackbar ---------- */
  t('shell', 'four tabs', () => { U.tab = 'today'; U.render(); const v = qa('#nav button').map(b => b.dataset.v).join(); return v === 'today,train,food,progress' || v; });
  t('shell', 'every view renders', () => ['today', 'plan', 'train', 'food', 'progress'].every(v => { U.tab = v; U.render(); return q('#main').textContent.length > 50; }));
  t('shell', 'plan highlights Today', () => { U.tab = 'plan'; U.render(); return q('#nav .on').dataset.v === 'today'; });
  t('shell', 'snack runs Undo once', () => { let r = 0; U.snack('Meal 2 ticked', { action: 'Undo', run: () => r++ }); const b = q('#snack .sn-a'); tap(b); tap(b); return (q('#snack .sn-t').textContent === 'Meal 2 ticked' && r === 1) || r; });
  t('shell', 'toast still works', () => { U.toast('Hello'); return q('#snack .sn-t').textContent === 'Hello'; });
  t('shell', 'no Fira font', () => !/Fira/.test(document.documentElement.innerHTML.slice(0, 200000)) && !/Fira/.test(getComputedStyle(document.body).fontFamily));
  t('shell', 'primary is the action yellow', () => { setToday(30); const b = q('#main .btn.pri'); return getComputedStyle(b).backgroundColor === 'rgb(245, 197, 24)' || getComputedStyle(b).backgroundColor; });
  t('shell', 'details remember open', () => { q('#main').innerHTML = U.det('zz', 'Head', 'Body'); const d = q('details[data-k=zz]'); d.open = true; d.dispatchEvent(new Event('toggle')); return U.open.zz === true && U.det('zz', 'H', 'B').includes(' open'); });

  shot('today', () => setToday(30));
  const tabShot = v => () => { setToday(30); U.tab = v; U.render(); };
  shot('train', tabShot('train'));
  shot('food', tabShot('food'));
  shot('progress', tabShot('progress'));

  G.UICHECK = only => {
    const want = only ? String(only).split(',') : null, fails = [];
    let pass = 0;
    T.filter(x => !want || want.includes(x.section)).forEach(x => {
      let r;
      try { r = x.fn(); } catch (e) { r = 'threw ' + (e && e.message); }
      if (r === true) pass++;
      else fails.push(`${x.section}: ${x.name}${r === false || r === undefined ? '' : ': ' + String(r).slice(0, 300)}`);
    });
    return { pass, fails };
  };
  G.UITEST = { t, shot, q, qa, tap, swipe, setToday, fresh, gymDay, closeAll };
})(window);
