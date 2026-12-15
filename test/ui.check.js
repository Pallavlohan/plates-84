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
  /* Run fn with Today's clock pinned to a minute of the day (Up next follows the clock). */
  const atMin = (min, fn) => { const o = U.nowMin; U.nowMin = () => min; try { return fn(); } finally { U.nowMin = o; } };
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

  /* ---------- today: week strip, Up next, one-line checklist ---------- */
  t('today', 'rows in time order', () => { setToday(30); const a = U.dayRows(30).filter(r => r.at !== null).map(r => r.at); return a.every((x, i) => !i || x >= a[i - 1]) || a.join(); });
  t('today', 'up next before 04:00 is the weigh-in', () => { setToday(30); const u = U.upNext(30, 200); return (u.row.key === 'weigh' && u.when === '04:00') || JSON.stringify(u); });
  t('today', 'up next at 13:00 is Meal 2 now', () => { setToday(30); const u = U.upNext(30, 780); return (u.row.key === 'm2' && u.when === 'Now') || u.row.key + u.when; });
  t('today', 'up next skips done', () => { setToday(30, { m2: 1 }); const u = U.upNext(30, 780); return (u.row.key === 'm3' && u.when === '15:45') || u.row.key; });
  t('today', 'never set up tomorrow', () => { setToday(30, { m4: 1 }); const u = U.upNext(30, 18 * 60 + 40); return u.row.key === 'bed' || u.row.key; });
  t('today', 'all done', () => { setToday(30); ENG.items(30).forEach(i => ENG.toggle(30, i.key, true)); const L = ENG.day(30); L.w = 90; L.swim = { done: true }; return U.upNext(30, 1200).all === true || JSON.stringify(U.upNext(30, 1200)); });
  t('today', 'session as up next labels the card', () => { const g = gymDay(); setToday(g, { m1: 1 }); ENG.day(g).w = 90; const u = U.upNext(g, 600); atMin(600, () => U.render()); return (u.row.key === 'session' && !q('#upnext') && q('.scard .eyebrow').textContent === 'Up next') || u.row.key; });
  t('today', 'up next card follows the clock', () => { setToday(30); atMin(780, () => U.render()); const c = q('#upnext'); return (!!c && c.textContent.includes('Meal 2') && c.textContent.includes('Now') && !!c.querySelector('.chk[data-k=m2]')) || (c ? c.textContent.slice(0, 80) : 'no card'); });
  t('today', 'week strip', () => { setToday(30); return qa('.wstrip button').length === 7 && q('.wstrip .sel').textContent.includes('30'); });
  t('today', 'one-line rows', () => { setToday(30); const s = getComputedStyle(q('.row .row-sub')); return (s.whiteSpace === 'nowrap' && s.textOverflow === 'ellipsis') || s.whiteSpace; });
  t('today', 'tick then undo', () => { setToday(30); tap(q('.row[data-k=m1] .chk')); const on = ENG.done(30, 'm1'); tap(q('#snack .sn-a')); return (on && !ENG.done(30, 'm1')) || on; });
  t('today', 'swipe right ticks', () => { setToday(30); swipe(q('.row[data-k=bed]'), 90, 4); return ENG.done(30, 'bed'); });
  t('today', 'diagonal drag never ticks', () => { setToday(30); swipe(q('.row[data-k=bed]'), 80, 60); return !ENG.done(30, 'bed'); });
  t('today', 'input rows do not swipe', () => { setToday(30); return !q('.row[data-k=weigh]').hasAttribute('data-swipe'); });
  t('today', 'ticker keeps focus', () => { setToday(30); const i = q('.row[data-k=weigh] input'); i.focus(); U.tick(true); U.syncTicker(); return document.activeElement === i; });
  t('today', 'before Day 1', () => { setToday(-2); return (q('#main').textContent.includes('Day 1 in 3 days') && !q('[data-swipe]')) || q('#main').textContent.slice(0, 80); });
  t('today', 'after Day 84', () => { setToday(90); return q('#main').textContent.includes('84 days, done'); });
  t('today', 'edge days', () => { setToday(30); U.dayN = 1; U.render(); const a = q('.dayhead [data-v="0"]'); U.dayN = 84; U.render(); const b = q('.dayhead [data-v="85"]'); return (a.disabled && b.disabled) || 'not disabled'; });
  t('today', 'plan view and back', () => { setToday(30); tap(q('[data-a=openPlan]')); const ok = U.tab === 'plan' && qa('#main .cal .cp').length === 84 && !q('#main').textContent.includes('How it gets harder'); G.appBack(); return (ok && U.tab === 'today') || U.tab; });
  t('today', 'row sheet', () => { setToday(30); tap(q('.row[data-k=bed] .row-main')); const ok = U.sheets.length === 1 && q('#sheet-root .sh-body').textContent.includes('04:00'); closeAll(); return ok || q('#sheet-root').textContent.slice(0, 80); });

  /* ---------- workout: one scrolling screen ---------- */
  let g = 0, wo = null;
  const open = () => { setToday(30); g = gymDay(); setToday(g); wo = ENG.workout(g); U.openOv('gym', { n: g }); };
  t('workout', 'one card per part', () => { open(); const want = 1 + (wo.power.length ? 1 : 0) + wo.items.length + (wo.jog ? 1 : 0); return qa('#overlay-root .gcard').length === want || qa('.gcard').length; });
  t('workout', 'jump bar matches cards', () => { open(); return (qa('.jb').length > 0 && qa('.jb').length === qa('.gcard').length) || qa('.jb').length; });
  t('workout', 'no pages left', () => { open(); return !q('.pdots') && !U.A.gStep && !q('.ov-foot .btn'); });
  t('workout', 'tick any order', () => { open(); const last = wo.items[wo.items.length - 1].exs.find(e => e.mode === 'lift'); tap(q(`#gc-x${wo.items.length - 1} .st-ck[data-a=tChk][data-id=${last.id}][data-i="0"]`)); const h = (ENG.S().hist[last.id] || []).find(x => x.d === g); return (h && h.sets.length === 1 && !(ENG.S().hist[wo.items[0].exs[0].id] || []).some(x => x.d === g)) || 'not logged'; });
  t('workout', 'rest shows as a bar', () => !!ENG.getRestTimer() && !!q('.rest.in.mini'));
  t('workout', 'back clears rest first', () => { G.appBack(); return !ENG.getRestTimer() && U.ov && U.ov.name === 'gym'; });
  t('workout', 'finish opens summary', () => { tap(q('[data-a=gFinish]')); return U.sheets.length === 1 && U.sheets[0].name === 'gymSum' && !!q('.sheet [data-a=gymFinish]'); });
  t('workout', 'back closes summary, not workout', () => { G.appBack(); return U.sheets.length === 0 && U.ov && U.ov.name === 'gym'; });
  t('workout', 'resume scrolls to first open exercise', () => { open(); const it = wo.items[0]; it.exs.filter(e => e.mode === 'lift').forEach(e => { for (let i = 0; i < e.sets; i++) tap(q(`.st-ck[data-a=tChk][data-id=${e.id}][data-i="${i}"]`)); }); U.closeOv(); U.openOv('gym', { n: g }); return U.ov.st.scrolledTo === 'gc-x1' || U.ov.st.scrolledTo; });
  t('workout', 'one figure animates', () => qa('#overlay-root .gcard[id^=gc-x] [data-rig]:not([data-still])').length === 1);
  t('workout', 'ticker keeps focus in a set', () => { const i = q('#overlay-root input.st-in'); i.focus(); U.tick(true); return document.activeElement === i; });
  t('workout', 'logging keeps the card in place', () => { open(); const b = q('#overlay-root .ov-body'), c = () => q('#gc-x0'), y = () => Math.round(c().getBoundingClientRect().top - b.getBoundingClientRect().top); b.scrollTop = b.scrollTop + y() - 80; const y0 = y(); tap(q('#gc-x0 .st-ck[data-a=tChk]')); const y1 = y(); return Math.abs(y1 - y0) <= 2 || `moved ${y0} -> ${y1}`; });
  const curJb = () => qa('.jb.cur').map(x => x.dataset.to).join();
  const scrollCard = id => { const b = q('#overlay-root .ov-body'), bar = b.querySelector('.jbar'); b.scrollTop += q('#' + id).getBoundingClientRect().top - (b.getBoundingClientRect().top + bar.offsetHeight) - 8; b.dispatchEvent(new Event('scroll')); };
  t('workout', 'jump bar follows scrolling', () => { open(); const b = q('#overlay-root .ov-body'); b.scrollTop = 0; b.dispatchEvent(new Event('scroll')); const at0 = curJb(); scrollCard('gc-x2'); const at2 = curJb(); scrollCard('gc-x0'); const back = curJb(); b.scrollTop = b.scrollHeight; b.dispatchEvent(new Event('scroll')); const end = curJb(), last = qa('#overlay-root .gcard').pop().id; return (at0 === 'gc-w' && at2 === 'gc-x2' && back === 'gc-x0' && end === last) || `${at0} ${at2} ${back} ${end}/${last}`; });
  t('workout', 'tapped part stays lit until a swipe', () => { const b = q('#overlay-root .ov-body'), ids = qa('#overlay-root .gcard').map(x => x.id), id = ids[ids.length - 2]; tap(q(`.jb[data-to="${id}"]`)); b.scrollTop = b.scrollHeight; b.dispatchEvent(new Event('scroll')); const held = curJb(); b.dispatchEvent(new Event('touchstart')); b.dispatchEvent(new Event('scroll')); const freed = curJb(); return (held === id && freed === ids[ids.length - 1]) || `${held} ${freed}, want ${id}`; });
  t('workout', 'save and finish', () => { tap(q('[data-a=gFinish]')); tap(q('.sheet [data-a=gymFinish]')); return ENG.done(g, 'gym') && !U.ov; });

  /* ---------- train: workout cards, tools, exercise search, guides ---------- */
  t('train', 'workout cards', () => { setToday(30); U.tab = 'train'; U.render(); return qa('.wcard').map(c => c.dataset.k).join() === 'A,B,pool,power' || qa('.wcard').map(c => c.dataset.k).join(); });
  t('train', 'start only on the day', () => { const g = gymDay(); setToday(g); U.tab = 'train'; U.render(); return q(`.wcard[data-k=${ENG.kind(g)}] [data-a=startSession]`) !== null; });
  t('train', 'every exercise listed', () => qa('.exr').length === Object.keys(PLAN.EX).length);
  t('train', 'search filters without re-render', () => { const i = q('#exq'); i.focus(); i.value = 'curl'; U.L.exSearch(i); const vis = qa('.exr').filter(r => !r.hidden); const ok = vis.length > 0 && vis.every(r => r.dataset.q.includes('curl')) && document.activeElement === i; i.value = 'zzz'; U.L.exSearch(i); return (ok && !q('#exnone').hidden) || 'search'; });
  t('train', 'reference text kept', () => ['Day 1 starting weights', 'Stop rules', 'How it gets harder', 'Every day', 'Reps left in the tank'].every(s => q('#main').textContent.includes(s)));
  t('train', 'hold switch keeps guide open', () => { U.open.tests = true; U.render(); const b = ENG.S().ankle.holdFrom; tap(q('.dt[data-k=tests] .toggle[data-f=ankle]')); return (ENG.S().ankle.holdFrom !== b && q('.dt[data-k=tests]').open) || 'closed'; });
  t('train', 'exercise sheet', () => { tap(q('.exr')); const ok = U.sheets[0] && U.sheets[0].name === 'ex'; U.closeSheet(); return ok; });

  /* ---------- food: today's meals, cook, shop, kitchen ---------- */
  t('food', 'four tabs', () => { setToday(30); U.tab = 'food'; U.sub.food = 'today'; U.render(); return qa('#main .seg button').map(b => b.dataset.v).join() === 'today,cook,shop,kitchen'; });
  t('food', 'meal tick shared with Today', () => { tap(q('.mrow[data-arg^="2|"] .chk')); U.tab = 'today'; U.render(); return ENG.done(30, 'm2') && !!q('.row[data-k=m2] .chk.on'); });
  t('food', 'no ticks before Day 1', () => { setToday(-2); U.tab = 'food'; U.render(); return qa('#main .chk').length === 0; });
  t('food', 'short root', () => { setToday(30); U.tab = 'food'; U.sub.food = 'today'; U.render(); return q('#main').textContent.length < 1200 || q('#main').textContent.length; });
  t('food', 'why sheet keeps the reasons', () => U.SH.why().body.includes('2,600'));
  t('food', 'kitchen keeps fixes', () => { U.sub.food = 'kitchen'; U.render(); return q('#main').textContent.includes('When something goes wrong'); });
  t('food', 'every sub renders', () => ['today', 'cook', 'shop', 'kitchen'].every(s => { U.sub.food = s; U.render(); return q('#main').textContent.length > 100; }));

  /* ---------- progress: stats, three tabs, settings behind the gear ---------- */
  t('progress', 'six stats and three tabs', () => { setToday(30); U.tab = 'progress'; U.sub.progress = 'workouts'; U.render(); return qa('#main .stat').length === 6 && qa('#main .seg button').map(b => b.dataset.v).join() === 'workouts,body,badges'; });
  t('progress', 'settings behind the gear', () => { const root = q('#main').textContent; tap(q('[data-v=settings]')); const sh = q('.sheet').textContent; U.closeSheet(); return (!root.includes('Reset all data') && ['Reset all data', 'Back up your data', 'What changed from the Gemini plan', 'Day 1'].every(s => sh.includes(s))) || 'settings'; });
  t('progress', 'body charts', () => { U.sub.progress = 'body'; U.render(); return !!q('#main .chart svg') && qa('#main .ci-row').length === PLAN.CHECKINS.length; });
  t('progress', 'badges', () => { U.sub.progress = 'badges'; U.render(); return qa('#main .bdg').length === PLAN.BADGES.length; });
  t('progress', 'restore shows the local save date', () => { const stamp = '2026-12-15T03:00:00.000Z', want = ENG.iso(new Date(stamp)); G.onImport(JSON.stringify({ exported: stamp, log: {} })); const box = q('.pick'), txt = box ? box.textContent : ''; if (box) tap(q('.pick [data-pk="0"]')); return txt.includes('saved ' + want) || txt; });
  t('progress', 'unit switch still works', () => { U.openSheet('settings'); tap(q('.sheet [data-a=setUnit][data-v=lb]')); const ok = ENG.S().unit === 'lb'; U.closeSheet(); return ok; });

  /* ---------- style: one type scale, no inline type or colour, one action colour, four radii ---------- */
  const textEls = root => qa('*', root).filter(el => !(el instanceof SVGElement) && Array.from(el.childNodes).some(c => c.nodeType === 3 && c.nodeValue.trim()));
  const layer = () => (U.sheets.length ? q('#sheet-root') : U.ov ? q('#overlay-root') : q('#main'));
  const tabScr = (tab, set) => () => { setToday(30); U.tab = tab; if (set) set(); U.render(); };
  const ovScr = (name, n, today) => () => { setToday(today || 30); U.tab = 'today'; U.render(); U.openOv(name, n === undefined ? undefined : { n }); };
  const shScr = (name, arg, pre) => () => { setToday(30); U.tab = 'progress'; U.render(); if (pre) pre(); U.openSheet(name, arg); };
  const SCREENS = [
    ['today', tabScr('today')], ['plan', tabScr('plan')],
    ['train', tabScr('train', () => ['warm', 'power', 'rules', 'rir', 'tests', 'weeks', 'daily', 'pool', 'day1'].forEach(k => { U.open[k] = true; }))],
    ...['today', 'cook', 'shop', 'kitchen'].map(v => ['food ' + v, tabScr('food', () => { U.sub.food = v; })]),
    ...['workouts', 'body', 'badges'].map(v => ['progress ' + v, tabScr('progress', () => { U.sub.progress = v; })]),
    ['onboard', ovScr('onboard')], ['gym', () => { setToday(30); const g = gymDay(); setToday(g); U.openOv('gym', { n: g }); }],
    ['swim 2', ovScr('swim', 2, 2)], ['swim 30', ovScr('swim', 30)], ['cook', () => { setToday(30); let n = 30; while (ENG.kind(n) !== 'R') n++; setToday(n); U.openOv('cook', { n }); }],
    ['mob', ovScr('mob', 3)], ['test', ovScr('test', 83, 83)],
    ['meal', shScr('meal', '2|30')], ['ex', shScr('ex', 'legpress|30')], ['checkin', shScr('checkin', 28)], ['ankle', shScr('ankle', 28)],
    ['swimtest', shScr('swimtest', 2)], ['settings', shScr('settings')],
    ['gymSum', () => { setToday(30); const g = gymDay(); setToday(g); U.openOv('gym', { n: g }); U.openSheet('gymSum', g); }],
  ];
  const screens = fn => SCREENS.forEach(([name, set]) => { closeAll(); set(); fn(layer(), name); closeAll(); });
  t('style', 'type scale', () => { const bad = new Set(); screens((root, nm) => textEls(root).forEach(el => { const px = parseFloat(getComputedStyle(el).fontSize); if (![12, 14, 16, 20, 28, 40, 64].includes(px)) bad.add(nm + ': ' + px + ' ' + el.tagName.toLowerCase() + '.' + el.className); })); return bad.size === 0 || [...bad].slice(0, 12).join(' | ') + ` (${bad.size})`; });
  t('style', 'no inline type or colour', () => { const bad = []; screens((root, nm) => qa('[style]', root).forEach(el => { if (/font-size|(^|;)\s*font:|(^|;)\s*color:|--acc/.test(el.getAttribute('style'))) bad.push(nm + ': ' + (el.className || el.tagName)); })); return bad.length === 0 || bad.slice(0, 40).join(' | ') + ` (${bad.length})`; });
  t('style', 'one action colour', () => { const bad = []; screens((root, nm) => qa('.btn.pri', root).forEach(b => { if (getComputedStyle(b).backgroundColor !== 'rgb(245, 197, 24)') bad.push(nm + ': ' + b.textContent.trim()); })); return bad.length === 0 || bad.join(' | '); });
  t('style', 'radii', () => { const ok = [10, 14, 20, 24]; const bad = []; screens((root, nm) => qa('.btn,.card,.inp,.chipb,.seg', root).forEach(el => { const r = parseFloat(getComputedStyle(el).borderTopLeftRadius); if (!ok.includes(r) && r < 99) bad.push(nm + ': ' + el.className + ' ' + r); })); return bad.length === 0 || bad.slice(0, 40).join(' | '); });

  const scr = name => () => { closeAll(); SCREENS.find(x => x[0] === name)[1](); };
  shot('onboard', scr('onboard'));
  shot('swim', scr('swim 30'));
  shot('swimtest', scr('swimtest'));
  shot('cook', scr('cook'));
  shot('mob', scr('mob'));
  shot('testday', scr('test'));
  shot('meal', scr('meal'));
  shot('exsheet', scr('ex'));
  shot('checkin', scr('checkin'));
  /* ---------- narrow: at 320 px wide nothing scrolls sideways (only checked when the window is 360 px or less) ---------- */
  t('narrow', 'no sideways scroll', () => { if (G.innerWidth > 360) return true; const bad = []; [['today'], ['plan'], ['train'], ['food', 'today'], ['food', 'cook'], ['food', 'shop'], ['food', 'kitchen'], ['progress', 'workouts'], ['progress', 'body'], ['progress', 'badges']].forEach(([tab, sub]) => { setToday(30); U.tab = tab; if (sub) U.sub[tab] = sub; U.render(); const m = q('#main'); if (m.scrollWidth > m.clientWidth + 1) bad.push(tab + (sub ? '/' + sub : '') + ' ' + m.scrollWidth); }); return bad.length === 0 || bad.join(' | '); });

  shot('today', () => setToday(30));
  shot('today-gym', () => setToday(gymDay()));
  shot('today-holiday', () => { setToday(30); ENG.S().start = '2026-12-07'; ENG.save(); U.dayN = 20; U.render(); });
  shot('prestart', () => setToday(-2));
  shot('today-backedup', () => { setToday(30); ENG.noteBackup(new Date()); U.render(); });
  shot('plan', () => { setToday(30); U.tab = 'plan'; U.render(); });
  const gymOpen = sets => { setToday(30); const d = gymDay(); setToday(d); U.openOv('gym', { n: d }); const e = ENG.workout(d).items[0].exs[0]; for (let i = 0; i < sets; i++) tap(q(`.st-ck[data-a=tChk][data-id=${e.id}][data-i="${i}"]`)); };
  shot('workout-start', () => gymOpen(0));
  shot('workout', () => gymOpen(2));
  shot('workout-scrolled', () => { gymOpen(2); const b = q('#overlay-root .ov-body'), bar = b.querySelector('.jbar'); b.scrollTop += q('#gc-x2').getBoundingClientRect().top - (b.getBoundingClientRect().top + bar.offsetHeight) - 8; b.dispatchEvent(new Event('scroll')); });
  shot('workout-sum', () => { gymOpen(2); tap(q('[data-a=gFinish]')); });
  const tabShot = v => () => { setToday(30); U.tab = v; U.render(); };
  shot('train', tabShot('train'));
  shot('train-guides', () => { setToday(30); ['warm', 'power', 'rules', 'rir', 'tests', 'weeks', 'daily', 'pool', 'day1'].forEach(k => { U.open[k] = true; }); U.tab = 'train'; U.render(); });
  shot('food', () => { setToday(30); U.tab = 'food'; U.sub.food = 'today'; U.render(); });
  shot('food-cook', () => { setToday(30); U.tab = 'food'; U.sub.food = 'cook'; U.render(); });
  shot('food-shop', () => { setToday(30); U.tab = 'food'; U.sub.food = 'shop'; U.render(); });
  shot('food-kitchen', () => { setToday(30); U.tab = 'food'; U.sub.food = 'kitchen'; U.render(); });
  shot('progress', () => { setToday(30); U.tab = 'progress'; U.sub.progress = 'workouts'; U.render(); });
  shot('progress-body', () => { setToday(30); U.tab = 'progress'; U.sub.progress = 'body'; U.render(); });
  shot('progress-badges', () => { setToday(30); U.tab = 'progress'; U.sub.progress = 'badges'; U.render(); });
  shot('settings', () => { setToday(30); U.tab = 'progress'; U.sub.progress = 'workouts'; U.render(); U.openSheet('settings'); });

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
  G.UITEST = { t, shot, q, qa, tap, swipe, setToday, fresh, gymDay, closeAll, atMin };
})(window);
