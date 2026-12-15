/* Plates 84 — state, calendar, progression, check-ins, scoring. */
(function (G) {
  'use strict';
  const D = G.PLAN;
  const KEY = 'plates84.v1';
  const E = {};
  const BIG_LIFTS = ['legpress', 'inclinedb', 'pulldown', 'rdl', 'inclinemach', 'row'];
  E.BIG_LIFTS = BIG_LIFTS;

  /* ---------- state ---------- */
  const DEF = () => ({ v: 1, start: D.START, unit: 'kg', sound: true, haptics: true, awake: true, riceLvl: 0, swaps: {}, log: {}, hist: {}, swim: {},
    ankle: { tests: {}, jog: {} }, checkins: {}, badges: {}, shop: {}, low: {}, busy: {}, flags: {}, base: {}, timers: [], notes: {}, onboarded: false, seen: {}, lastBackup: null, savedAt: 0 });
  let S = DEF();
  E.S = () => S;
  const bridge = () => (G.Android && typeof G.Android === 'object') ? G.Android : null;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  // One shape for every state, whether it came from web storage, the native file or a restored backup.
  const normalize = raw => {
    const s = Object.assign(DEF(), isObj(raw) ? raw : {}), base = DEF();
    Object.keys(base).forEach(k => {
      if ((isObj(base[k]) && !isObj(s[k])) || (Array.isArray(base[k]) && !Array.isArray(s[k]))) s[k] = base[k];
    });
    ['tests', 'jog'].forEach(k => { if (!isObj(s.ankle[k])) s.ankle[k] = {}; });
    if (!ISO.test(s.start)) s.start = D.START;
    if (s.unit !== 'kg' && s.unit !== 'lb') s.unit = 'kg';
    if (s.lastBackup !== null && !ISO.test(s.lastBackup)) s.lastBackup = null;
    return s;
  };
  const parseState = raw => { try { const o = JSON.parse(raw); return isObj(o) ? o : null; } catch (e) { return null; } };
  E.load = () => {
    let raw = null, a = null, b = null;
    try { raw = localStorage.getItem(KEY); a = raw ? parseState(raw) : null; } catch (e) { /* storage off */ }
    // Keep a copy of anything unreadable instead of silently writing over it.
    if (raw && !a) { try { localStorage.setItem(KEY + '.corrupt', raw); } catch (e) { /* full */ } }
    const br = bridge();
    if (br && br.loadState) { try { const f = br.loadState(); b = f ? parseState(f) : null; } catch (e) { /* none */ } }
    // Every save writes both copies. After an abrupt kill web storage can be seconds behind the file, so take the newer one.
    // Ties and older saves without a timestamp keep the web-storage copy, as before.
    S = normalize(a && b ? ((b.savedAt || 0) > (a.savedAt || 0) ? b : a) : (a || b));
    return S;
  };
  let saveT = 0;
  E.saveNow = () => {
    clearTimeout(saveT); saveT = 0;
    S.savedAt = Date.now();
    const s = JSON.stringify(S);
    try { localStorage.setItem(KEY, s); } catch (e) { /* full */ }
    const b = bridge();
    if (b && b.saveState) { try { b.saveState(s); } catch (e) { /* ignore */ } }
  };
  E.save = () => { if (!saveT) saveT = setTimeout(E.saveNow, 250); };
  E.replace = obj => { (S.timers || []).forEach(t => cancelNative(t.id)); S = normalize(obj); E.saveNow(); E.syncTimers(); };
  E.reset = () => { (S.timers || []).forEach(t => cancelNative(t.id)); S = DEF(); E.saveNow(); };
  E.day = n => (S.log[n] = S.log[n] || {});

  /* ---------- dates ---------- */
  const pad2 = x => String(x).padStart(2, '0');
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  E.dateOf = n => { const d = parse(S.start); d.setDate(d.getDate() + n - 1); return d; };
  E.iso = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  /* ---------- backups ---------- */
  E.backupAge = now => { if (!S.lastBackup) return null; const a = Math.round((parse(E.iso(now)) - parse(S.lastBackup)) / 864e5); return isFinite(a) ? Math.max(0, a) : null; };
  E.noteBackup = now => { S.lastBackup = E.iso(now); E.save(); };
  // Data only lives on the phone, so nudge for a backup from day 7, then every 14 days.
  E.backupDue = (n, now) => { if (n < 7) return false; const a = E.backupAge(now); return a === null || a >= 14; };
  E.todayN = () => {
    const now = new Date(); const t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    return Math.round((t - parse(S.start)) / 86400000) + 1;
  };
  E.clampN = n => Math.min(84, Math.max(1, n));
  E.week = n => Math.ceil(n / 7);
  E.phase = w => D.PHASES.find(p => w >= p.from && w <= p.to) || D.PHASES[0];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  E.fmtDate = (n, long) => { const d = E.dateOf(n); return long ? `${WD[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}` : `${MON[d.getMonth()]} ${d.getDate()}`; };
  E.holiday = n => { const d = E.dateOf(n); return D.HOLIDAYS[`${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`] || null; };

  /* ---------- calendar ---------- */
  const BASE = [null];
  (function () { let g = 0; for (let n = 1; n <= 84; n++) { let k = D.PATTERN[(n - 1) % 7]; if (k === 'gym') { k = g % 2 === 0 ? 'A' : 'B'; g++; } BASE.push(k); } })();
  E.src = n => (S.swaps[n] !== undefined ? S.swaps[n] : n);
  E.kind = n => (n < 1 || n > 84) ? null : BASE[E.src(n)];
  E.isGym = n => { const k = E.kind(n); return k === 'A' || k === 'B'; };
  E.swap = (a, b) => {
    if (a < 1 || b < 1 || a > 84 || b > 84) return;
    const sa = E.src(a), sb = E.src(b);
    S.swaps[a] = sb; S.swaps[b] = sa;
    if (S.swaps[a] === a) delete S.swaps[a];
    if (S.swaps[b] === b) delete S.swaps[b];
    E.save();
  };
  E.swapWarn = (a, b) => {
    const k = n => (n === a ? E.kind(b) : n === b ? E.kind(a) : E.kind(n));
    const gym = n => { const x = k(n); return x === 'A' || x === 'B'; };
    for (let n = Math.min(a, b) - 1; n <= Math.max(a, b); n++) if (n >= 1 && n < 84 && gym(n) && gym(n + 1)) return `That puts gym days back to back on Days ${n} and ${n + 1}. The plan says never two gym days in a row.`;
    return null;
  };
  E.gymDaysOfWeek = w => { const r = []; for (let n = (w - 1) * 7 + 1; n <= w * 7; n++) if (E.isGym(n) && E.src(n) !== 83) r.push(n); return r; };
  E.powerSlot = n => { if (!E.isGym(n)) return 0; const i = E.gymDaysOfWeek(E.week(n)).indexOf(n); return i === 0 ? 1 : i === 1 ? 2 : 0; };
  E.restDaysOfWeek = w => { const r = []; for (let n = (w - 1) * 7 + 1; n <= w * 7; n++) if (E.kind(n) === 'R') r.push(n); return r; };
  E.isWaistDay = n => E.kind(n) === 'R' && E.restDaysOfWeek(E.week(n))[0] === n;
  E.isPhotoDay = n => (E.isWaistDay(n) && E.week(n) % 2 === 1) || n === 84;
  E.isTestDay = n => E.isGym(n) && E.src(n) === 83;
  E.isSwimTest = n => E.kind(n) === 'SH' && D.SWIM_TESTS.includes(E.src(n));
  E.isCheckin = n => D.CHECKINS.includes(n);
  E.isAnkleTestDay = n => n === 28 || ((n === 42 || n === 56) && !E.jumpsPassedBefore(n) && E.ankleTestFailedBefore(n));
  E.batchFor = n => {
    if (E.kind(n) !== 'R') return null;
    let next = n + 1; while (next <= 87 && (next > 84 ? D.PATTERN[(next - 1) % 7] !== 'R' : E.kind(next) !== 'R')) next++;
    const days = Math.min(4, Math.max(2, next - n));
    const firstOfWeek = E.restDaysOfWeek(E.week(n))[0] === n;
    return { days, idx: days === 4 ? 0 : days === 3 ? 1 : 2, label: firstOfWeek ? 'Batch 1' : 'Batch 2', feeds: `Days ${n}–${Math.min(n + days - 1, 87)}` };
  };
  E.jogDay = n => { if (E.week(n) !== 6 || !E.isGym(n)) return false; const g = E.gymDaysOfWeek(6); return n === g[0] || n === g[g.length - 1]; };
  E.leaveTime = n => (E.week(n) >= 5 && E.powerSlot(n) && E.powerList(n).length ? '10:45' : '11:00');

  E.session = n => {
    const k = E.kind(n);
    if (!k) return null;
    const K = D.KINDS[k];
    const s = { n, k, name: K.name, long: K.long, col: K.col, tags: [] };
    if (E.isTestDay(n)) { s.name = 'Test day'; s.long = 'One hard set per big lift, jumps and sprints'; s.test = true; }
    if (E.isSwimTest(n)) { s.name = 'Swim test'; s.long = '400 m and 200 m all-out'; s.swimTest = true; }
    if (k === 'R') { const b = E.batchFor(n); s.batch = b; s.long = `Walk and cook ${b.label.toLowerCase()} (${b.days} days)`; }
    if (E.isCheckin(n)) s.tags.push(n === 84 ? 'Finish check-in' : 'Check-in');
    if (E.isAnkleTestDay(n)) s.tags.push('Ankle test');
    if (E.isWaistDay(n)) s.tags.push(E.isPhotoDay(n) ? 'Waist and photos' : 'Waist');
    if (E.powerSlot(n) && E.powerList(n).length) s.tags.push('Power block');
    if (E.jogDay(n)) s.tags.push('Easy jog');
    if (E.holiday(n)) s.tags.push(E.holiday(n));
    if (n === 84) s.tags.push('Finish');
    return s;
  };

  /* ---------- ankle, shoulder, run-down ---------- */
  E.ankleHold = n => { const f = S.ankle.holdFrom; return !!f && n >= f && n < f + 7; };
  E.shoulderHold = n => { const f = S.flags.shoulderFrom; return !!f && n >= f && n < f + 7; };
  E.easyActive = n => { const f = S.flags.easyFrom; return !!f && n >= f && n < f + 5; };
  E.jumpsPassedBefore = n => Object.keys(S.ankle.tests).some(d => +d < n && S.ankle.tests[d].pass && (!S.ankle.holdFrom || +d >= S.ankle.holdFrom));
  E.ankleTestFailedBefore = n => Object.keys(S.ankle.tests).some(d => +d < n && !S.ankle.tests[d].pass);
  E.jumpsOK = n => E.week(n) >= 5 && !E.ankleHold(n) && E.jumpsPassedBefore(n);
  E.sprintsOK = n => { const j = S.ankle.jog || {}; const v = Object.values(j); return v.length >= 2 && v.every(p => p <= 1); };
  E.powerList = n => {
    const w = E.week(n), slot = E.powerSlot(n);
    if (!slot || E.isTestDay(n)) return [];
    const P = D.POWER[w];
    if (!P) return [];
    let list = (P.all || (slot === 1 ? P.s1 : P.s2) || []).slice();
    if (P.jumps && !E.jumpsOK(n)) return D.POWER_LOCKED.map(x => Object.assign({ locked: E.ankleHold(n) ? 'ankle hold' : 'ankle test' }, x));
    if (!E.sprintsOK(n)) list = list.map(x => (x.id === 'sprint' || x.id === 'shuttle') ? Object.assign({}, x.id === 'sprint' ? { id: 'boxjump', sets: '3 × 5', n: 3, rest: 90, note: '50 cm, step down' } : { id: 'linehops', sets: '2 × 10', n: 2, rest: 60 }, { swapped: x.id }) : x);
    return list;
  };

  /* ---------- gym sessions ---------- */
  E.rir = (w, big, stop2) => {
    let r = w === 1 ? 3 : w <= 4 ? 2 : (w === 5 || w === 7) ? (big ? 2 : 1) : w === 6 ? 4 : w <= 11 ? 1 : 3;
    if (stop2) r = Math.max(2, r);
    return r;
  };
  E.stepFor = (type, u) => (u === 'lb' ? { leg: 10, upper: 5, small: 5 } : { leg: 5, upper: 2.5, small: 2.5 })[type];
  E.workout = n => {
    const k = E.kind(n), w = E.week(n);
    if (k !== 'A' && k !== 'B') return null;
    const deload = w === 6, taper = w === 12, peak = w >= 8 && w <= 11, busy = !!S.busy[w], easy = E.easyActive(n);
    const aHold = E.ankleHold(n), sHold = E.shoulderHold(n);
    const items = D.GYM[k].map(slot => {
      const subs = slot.pair || [slot];
      const exs = subs.map((x, i) => {
        let id = x.id === 'squat' ? (w <= 4 ? 'goblet' : 'splitsq') : x.id;
        const big = !!slot.big;
        const range = ((peak || taper) && slot.peak) ? slot.peak : (x.std || slot.std);
        let sets = range[0]; const lo = range[1], hi = range[2];
        if (deload) sets = (+slot.n <= 4) ? 2 : 1;
        else if (taper) sets = big ? 2 : 1;
        else if (busy && !big) sets = Math.max(1, sets - 1);
        if (easy) sets = Math.max(1, Math.ceil(sets / 2));
        const notes = [];
        let mode = 'lift';
        if (aHold && id === 'splitsq') { id = 'legpress'; notes.push('Ankle hold: leg press with feet higher replaces split squats this week.'); }
        if (aHold && (id === 'lpcalf' || id === 'slcalf')) { mode = 'hold'; notes.push('Ankle hold: calf hold 3 × 30 s instead of raises.'); }
        if (sHold && slot.shoulder) { mode = 'skip'; notes.push('Shoulder hold: skip incline pressing for 7 days. Rows and face pulls stay.'); }
        if (id === 'slcalf' && w <= 2) notes.push('Both legs together in weeks 1–2.');
        if (id === 'goblet' && w <= 2) notes.push('Heels on small plates if stiff.');
        if (id === 'goblet' && (w === 3 || w === 4)) notes.push('Flat feet once knee-to-wall reaches 9 cm.');
        if (id === 'splitsq' && w >= 7) notes.push('Back foot on a bench only at 0/10 ankle pain.');
        if (peak && id === 'splitsq') notes.push('Heavier, same 8–12 reps each leg.');
        if (deload) notes.push('Easy week: same weights, stop 4 short.');
        if (taper) notes.push('Same weights, stop 3 short.');
        const ex = D.EX[id];
        return { key: slot.n + (subs.length > 1 ? 'ab'[i] : ''), id, ex, sets, lo, hi, rir: E.rir(w, big, ex.stop2), rest: slot.rest, big, notes, mode,
          sug: E.suggest(id, n, lo, hi, E.rir(w, big, ex.stop2)) };
      });
      return { n: slot.n, pair: subs.length > 1, rest: slot.rest, exs };
    });
    return { n, k, w, items, deload, taper, peak, busy, easy, power: E.powerList(n), jog: E.jogDay(n), first: !(S.hist[k === 'A' ? 'legpress' : 'rdl'] || []).some(h => h.d < n) };
  };
  // Exact at 1 rep, Epley slope through 10 reps, smooth asymptotic taper above 10 (max 1.42x) so high-rep sets cannot inflate 1RM/PRs.
  const e1rmFactor = r => {
    if (!r || r <= 0) return 0;
    if (r <= 10) return 1 + (r - 1) / 30;
    return 1.3 + 0.12 * (1 - Math.exp(-(r - 10) / 3.6));
  };
  E.e1rm = (w, r) => (w > 0 && r > 0 ? w * e1rmFactor(r) : 0);
  E.weightFor = (e1, r) => { const f = e1rmFactor(r); return e1 > 0 && f > 0 ? e1 / f : 0; };
  E.toKg = (w, u) => (u === 'lb' ? w * 0.45359237 : w);
  E.fromKg = (w, u) => (u === 'lb' ? w / 0.45359237 : w);
  E.convertWeight = (w, fromU, toU) => {
    if (fromU === toU || !w || w <= 0) return w || 0;
    return Math.round(E.fromKg(E.toKg(w, fromU), toU) * 2) / 2;
  };
  const floorTo = (x, s) => Math.floor(x / s + 1e-6) * s;
  E.history = (id, before) => (S.hist[id] || []).filter(h => (before === undefined || h.d < before) && h.sets && h.sets.length);
  E.suggest = (id, n, lo, hi, rir) => {
    const ex = D.EX[id];
    const h = E.history(id, n);
    if (!h.length) { const u = S.unit; return { w: ex.start[u], u, first: true, why: ex.startTxt }; }
    const last = h[h.length - 1], u = last.u || S.unit;
    const lw = Math.max.apply(null, last.sets.map(s => s.w));
    const step = E.stepFor(ex.step, u), wk = E.week(n), lastWk = E.week(last.d);
    const noAdd = wk === 6 || wk === 12 || lastWk === 6 || lastWk === 12 || E.easyActive(n);
    if (lo < (last.lo || lo) && !noAdd) {
      const best = last.sets.reduce((a, s) => (E.e1rm(s.w, s.r + (s.rir || 0)) > E.e1rm(a.w, a.r + (a.rir || 0)) ? s : a), last.sets[0]);
      const e = E.e1rm(best.w, best.r + (best.rir || 0));
      const nw = floorTo(E.weightFor(e, lo + 1 + rir), step);
      return { w: Math.max(lw, nw), u, why: `New range ${lo}–${hi}: heavier sets.`, up: nw > lw };
    }
    const work = last.sets.filter(s => s.w >= lw - 1e-9);
    const allTop = work.length >= (last.target || work.length) && work.every(s => s.r >= (last.hi || hi));
    if (allTop && !noAdd) return { w: lw + step, u, why: `Every set hit ${last.hi || hi} last time. Add ${step} ${u}, back to ${lo} reps.`, up: true };
    const same = h.slice(-3);
    const lwKg = E.toKg(lw, u);
    if (same.length === 3 && same.every(x => Math.abs(E.toKg(Math.max.apply(null, x.sets.map(s => s.w)), x.u || S.unit) - lwKg) < 0.6)) {
      const tot = same.map(x => x.sets.reduce((a, s) => a + s.r, 0));
      if (tot[2] <= tot[1] && tot[1] <= tot[0]) return { w: lw, u, why: 'Stalled two sessions: watch your set-2 video, then add 1 rep or the smallest weight on set 1.', stall: true };
    }
    return { w: lw, u, why: noAdd ? 'Same weights this week.' : `Same weight until every set reaches ${hi}.` };
  };
  /* ---------- pinned exercise notes (seat height, grip, machine number) ---------- */
  E.NOTE_MAX = 140;
  E.note = id => (typeof S.notes[id] === 'string' ? S.notes[id] : '');
  E.setNote = (id, text) => {
    const t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, E.NOTE_MAX);
    if (t) S.notes[id] = t; else delete S.notes[id];
    E.save();
    return t;
  };
  /* ---------- a session left open: started, not finished, not stale ---------- */
  E.LIVE_MAX_MS = 5 * 3600000;
  E.liveSession = (now = Date.now()) => {
    let best = null;
    Object.keys(S.log).forEach(k => {
      const n = +k, L = S.log[k];
      ['gym', 'cook'].forEach(kind => {
        const x = L && L[kind];
        if (!x || !x.start || x.done || now - x.start > E.LIVE_MAX_MS || x.start > now) return;
        if (!best || x.start > best.start) best = { n, kind, start: x.start, step: x.step || 0 };
      });
    });
    return best;
  };
  E.saveExercise = (n, id, rec) => {
    S.hist[id] = (S.hist[id] || []).filter(h => h.d !== n);
    if (rec.sets.length) S.hist[id].push(rec);
    S.hist[id].sort((a, b) => a.d - b.d);
    E.save();
  };
  E.removeSet = (n, id, i) => {
    const rec = (S.hist[id] || []).find(h => h.d === n);
    if (!rec || i < 0 || i >= rec.sets.length) return;
    rec.sets.splice(i, 1);
    E.saveExercise(n, id, rec);
  };
  E.bestE1 = (id, before) => {
    let b = 0;
    E.history(id, before).forEach(h => h.sets.forEach(s => { b = Math.max(b, E.e1rm(E.toKg(s.w, h.u), s.r)); }));
    return b;
  };
  E.sessionE1 = h => (!h || !h.sets || !h.sets.length ? 0 : Math.max.apply(null, h.sets.map(s => E.e1rm(E.toKg(s.w, h.u), s.r))));
  /* per-session numbers for charts, records and the workout log. All weights in kg. Per-hand lifts count both hands for volume. */
  E.sessionStats = (id, h) => {
    const z = { top: 0, e1: 0, bestSet: 0, vol: 0, reps: 0, sets: 0 };
    if (!h || !h.sets || !h.sets.length) return z;
    const hands = D.EX[id] && D.EX[id].perHand ? 2 : 1;
    h.sets.forEach(s => {
      const kg = E.toKg(s.w, h.u), v = kg * s.r * hands;
      z.top = Math.max(z.top, kg); z.e1 = Math.max(z.e1, E.e1rm(kg, s.r)); z.bestSet = Math.max(z.bestSet, v);
      z.vol += v; z.reps += s.r; z.sets++;
    });
    return z;
  };
  E.METRICS = ['e1', 'top', 'bestSet', 'vol', 'reps'];
  E.metricSeries = (id, m) => E.history(id).map(h => [h.d, E.sessionStats(id, h)[m]]);
  E.records = id => {
    const out = {};
    E.history(id).forEach(h => {
      const st = E.sessionStats(id, h);
      ['e1', 'top', 'bestSet', 'vol', 'reps'].forEach(m => { if (st[m] > 0 && (!out[m] || st[m] > out[m].v + 1e-9)) out[m] = { v: st[m], d: h.d }; });
    });
    return out;
  };
  /* every gym day with at least one logged set, newest first */
  E.workoutLog = () => {
    const days = {};
    Object.keys(S.hist).forEach(id => (S.hist[id] || []).forEach(h => {
      if (!h.sets || !h.sets.length || !D.EX[id]) return;
      const w = days[h.d] = days[h.d] || { n: h.d, k: E.kind(h.d), sets: 0, vol: 0, reps: 0, exs: [] };
      const st = E.sessionStats(id, h);
      w.sets += st.sets; w.vol += st.vol; w.reps += st.reps; w.exs.push({ id, h });
    }));
    const prs = E.prs();
    return Object.values(days).map(w => {
      const g = (S.log[w.n] || {}).gym || {};
      w.mins = g.start ? Math.max(0, Math.round(((g.end || g.start) - g.start) / 60000)) : 0;
      w.done = !!g.done;
      w.prs = prs.filter(p => p.d === w.n).length;
      return w;
    }).sort((a, b) => b.n - a.n);
  };
  /* plate calculator: plates per side, largest first. bar = weight that isn't plates (0 for a plates-only leg press) */
  E.PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
  E.plateLoad = (total, u, bar, avail) => {
    bar = bar || 0; avail = avail || E.PLATES[u] || E.PLATES.kg;
    const side = Math.max(0, (total - bar) / 2), plates = [];
    let rest = side;
    avail.forEach(p => { while (rest >= p - 1e-6) { plates.push(p); rest -= p; } });
    rest = Math.round(rest * 100) / 100;
    return { side, plates, left: rest * 2, low: total < bar };
  };
  /* warm-up sets before the working weight w. First lift of the day: half × 6, then ¾ × 3.
     Later big lifts: one primer at 60 % × 5. Small isolation moves: none (the first working set warms them). */
  E.warmupSets = (w, u, type, first) => {
    if (!(w > 0)) return [];
    const step = E.stepFor(type, u), r = x => Math.max(0, Math.round(x / step) * step);
    const plan = first ? [[0.5, 6], [0.75, 3]] : type === 'small' ? [] : [[0.6, 5]];
    const out = [];
    plan.forEach(([f, reps]) => { const x = r(w * f); if (x > 0 && x < w && !out.some(o => o.w === x)) out.push({ w: x, r: reps }); });
    return out;
  };
  /* muscles a logged workout trained: primary from every lift done, secondary minus those */
  E.workoutMuscles = n => {
    const ids = Object.keys(S.hist).filter(id => (S.hist[id] || []).some(h => h.d === n && h.sets && h.sets.length));
    const prim = [], sec = [];
    ids.forEach(id => { const x = D.EX[id]; if (!x) return; (x.prim || []).forEach(k => { if (!prim.includes(k)) prim.push(k); }); });
    ids.forEach(id => { const x = D.EX[id]; if (!x) return; (x.sec || []).forEach(k => { if (!prim.includes(k) && !sec.includes(k)) sec.push(k); }); });
    return { prim, sec, ids };
  };
  E.prs = () => {
    const out = [];
    Object.keys(S.hist).forEach(id => {
      let best = 0;
      (S.hist[id] || []).forEach((h, i) => {
        if (!h.sets || !h.sets.length || D.EX[id] === undefined) return;
        const e = E.sessionE1(h);
        if (i > 0 && best > 0 && e > best * 1.005) out.push({ id, d: h.d, e });
        best = Math.max(best, e);
      });
    });
    return out;
  };
  E.liftsDown = n => {
    let c = 0;
    BIG_LIFTS.forEach(id => {
      const h = E.history(id);
      const recent = h.filter(x => x.d > n - 7 && x.d <= n), older = h.filter(x => x.d > n - 21 && x.d <= n - 7);
      if (!recent.length || !older.length) return;
      const r = E.sessionE1(recent[recent.length - 1]), o = Math.max.apply(null, older.map(E.sessionE1));
      if (o > 0 && r <= o * 0.95) c++;
    });
    return c;
  };
  E.runDown = n => {
    let c = 0;
    BIG_LIFTS.concat(['goblet', 'splitsq']).forEach(id => {
      const h = E.history(id, n + 1).slice(-3);
      if (h.length === 3) { const e = h.map(E.sessionE1); if (e[2] < e[1] && e[1] < e[0]) c++; }
    });
    return c >= 3;
  };

  /* ---------- swim ---------- */
  E.pace = n => {
    const ds = Object.keys(S.swim).map(Number).filter(d => d <= n && S.swim[d].pace).sort((a, b) => a - b);
    return ds.length ? S.swim[ds[ds.length - 1]].pace : null;
  };
  E.fmtSec = s => { if (s === null || s === undefined || isNaN(s)) return '–'; s = Math.round(s); if (s >= 3600) { if (s >= 86400) return 'over a day'; return `${Math.floor(s / 3600)}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}`; } return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
  E.parseTime = t => { if (!t) return null; t = String(t).trim(); if (/^\d+$/.test(t)) return +t; const m = t.match(/^(\d+)[:.](\d{1,2})$/); return m ? +m[1] * 60 + +m[2] : null; };
  E.swimPlan = n => {
    const k = E.kind(n);
    if (k !== 'SH' && k !== 'SE') return null;
    const base = D.SWIM[k], p = E.pace(n);
    const parts = base.parts.map(x => {
      let y = Object.assign({}, x);
      if (x.alt && n >= x.alt.from) y = Object.assign(y, x.alt);
      if (x.slow && p && p > 135) y = Object.assign(y, x.slow, { note: 'Test pace slower than 2:15, so 4 × 200 m. ' + x.note });
      if (x.pace !== undefined) y.target = p ? p + x.pace : null;
      return y;
    });
    return { k, name: base.name, time: base.time, dist: base.dist, effort: base.effort, parts, pace: p, total: parts.reduce((a, x) => a + x.m, 0) };
  };

  /* ---------- body + check-ins ---------- */
  E.weights = () => { const r = []; for (let n = 1; n <= 84; n++) { const w = S.log[n] && S.log[n].w; if (typeof w === 'number') r.push([n, w]); } return r; };
  E.avg7 = n => { const v = []; for (let d = n - 6; d <= n; d++) { const w = S.log[d] && S.log[d].w; if (typeof w === 'number') v.push(w); } return v.length >= 3 ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  E.waistAt = n => { for (let d = n; d >= Math.max(1, n - 13); d--) { const x = S.log[d] && S.log[d].waist; if (typeof x === 'number') return x; } return null; };
  E.startWaist = () => { if (typeof S.base.waist === 'number') return S.base.waist; for (let d = 1; d <= 84; d++) { const x = S.log[d] && S.log[d].waist; if (typeof x === 'number') return x; } return null; };
  E.checkin = n => {
    const weeks = n === 14 ? 1 : 2;
    const now = E.avg7(n), prev = E.avg7(n - 7 * weeks);
    const rate = (now !== null && prev !== null) ? (prev - now) / weeks : null;
    const wNow = E.waistAt(n), wPrev = E.waistAt(n - 7 * weeks);
    const wd = (wNow !== null && wPrev !== null) ? wNow - wPrev : null;
    const down = E.liftsDown(n);
    const w0 = E.startWaist();
    const fin = (now !== null && now <= D.FINISH.kg) || (w0 !== null && wNow !== null && wNow <= w0 - D.FINISH.waistDrop);
    let v;
    if (fin) v = 'finish';
    else if (n === 14) v = 'hold14';
    else if (rate === null) v = 'nodata';
    else if (rate < 0.25 && (wd === null || wd > -0.5)) v = 'cut';
    else if (rate > 0.6 || down >= 2) v = 'boost';
    else if (rate < 0.25) v = 'holdWaist';
    else v = 'hold';
    return { n, now, prev, rate, wNow, wPrev, wd, down, verdict: v, w0 };
  };
  E.VERDICT = {
    finish: ['Finish line', 'Cut done. Add about 110 g dry rice a day (+400 kcal) for 14 days, then another 55 g (+200) for slow muscle gain.'],
    hold14: ['Change nothing', 'Scale flat or even up 0.2–1.5 kg is normal at Day 14: creatine water and new-lifter swelling. Keep the same menu, whatever the scale says.'],
    nodata: ['Not enough data', 'Log at least 3 weigh-ins in each of the two weeks being compared, then open this check-in again.'],
    cut: ['Cut Toggle', 'Losing under 0.25 kg a week and the waist isn’t moving. First check you’re weighing oil and seeds. Still stuck: 40 g less dry rice a day (−150 kcal).'],
    boost: ['Fuel Boost', 'Losing over 0.60 kg a week, or lifts are slipping. 40 g more dry rice a day (+150 kcal).'],
    hold: ['Change nothing', 'You’re inside the 0.25–0.60 kg a week band. Same menu, same rice.'],
    holdWaist: ['Change nothing', 'The scale is slow, under 0.25 kg a week, but your waist is shrinking, so the cut is working. The Cut Toggle is only for a slow scale and a waist that isn’t moving.'],
  };
  E.rice = idx => D.RICE_BASE[idx] + D.RICE_PER_LVL[idx] * S.riceLvl;
  E.riceWater = idx => Math.round(E.rice(idx) * 1.5333 / 5) * 5;
  E.dayMacros = n => {
    const m = D.MACROS, chia = n >= 8 ? 1 : 0, L = S.riceLvl;
    return { kcal: m.kcal + chia * 30 + L * D.RICE_STEP.kcal, p: m.p + chia + L * D.RICE_STEP.p, c: m.c + chia * 3 + L * D.RICE_STEP.c, f: m.f + chia * 2 };
  };
  E.mealMacros = (mealNum, n) => {
    const m = D.MEALS[mealNum - 1];
    if (!m) return null;
    if (m.n === 1 && n >= 8 && m.from8) return Object.assign({}, m.from8);
    const L = S.riceLvl;
    if (m.n === 2 || m.n === 4) {
      const baseRice = m.n === 2 ? 125 : 65, frac = baseRice / 190;
      return {
        kcal: m.kcal + Math.round(L * D.RICE_STEP.kcal * frac),
        p: m.p + Math.round(L * D.RICE_STEP.p * frac),
        c: m.c + Math.round(L * D.RICE_STEP.c * frac),
        f: m.f,
        riceG: Math.max(0, baseRice + Math.round(L * 40 * frac)),
      };
    }
    return { kcal: m.kcal, p: m.p, c: m.c, f: m.f };
  };

  /* ---------- daily checklist + scoring ---------- */
  E.items = n => {
    const k = E.kind(n);
    if (!k) return [];
    const it = [{ key: 'weigh', label: 'Weigh-in', xp: D.XP.weigh }];
    it.push({ key: 'm1', label: 'Meal 1', xp: 5 }, { key: 'm2', label: 'Meal 2', xp: 5 }, { key: 'm3', label: 'Meal 3', xp: 5 }, { key: 'm4', label: 'Meal 4', xp: 5 });
    it.push({ key: 'supp', label: 'Supplements', xp: 5 });
    if (k === 'A' || k === 'B') it.push({ key: 'gym', label: E.isTestDay(n) ? 'Test day' : 'Gym ' + k, xp: E.isTestDay(n) ? D.XP.test : D.XP.gym, session: true });
    if (k === 'SH' || k === 'SE') it.push({ key: 'swim', label: E.isSwimTest(n) ? 'Swim test' : D.KINDS[k].name, xp: E.isSwimTest(n) ? D.XP.swim + D.XP.swimtest : D.XP.swim, session: true });
    if (k === 'R') it.push({ key: 'cook', label: 'Batch cook', xp: D.XP.cook, session: true });
    it.push({ key: 'steps', label: '8,500 steps', xp: 5 }, { key: 'mob', label: 'Mobility, 4 min', xp: 5 });
    const waist = E.isWaistDay(n);
    if (waist) it.push({ key: 'waist', label: 'Waist', xp: 5 });
    if ((waist && E.week(n) % 2 === 1) || n === 84) it.push({ key: 'photo', label: 'Progress photos', xp: 5 });
    if (E.isAnkleTestDay(n)) it.push({ key: 'ankletest', label: 'Ankle test', xp: D.XP.ankletest });
    if (E.isCheckin(n)) it.push({ key: 'check', label: 'Check-in', xp: D.XP.check });
    it.push({ key: 'bed', label: 'In bed by 19:30', xp: 5 });
    return it;
  };
  E.done = (n, key) => {
    const L = S.log[n] || {};
    switch (key) {
      case 'weigh': return typeof L.w === 'number';
      case 'waist': return typeof L.waist === 'number';
      case 'gym': return !!(L.gym && L.gym.done);
      case 'swim': return !!(L.swim && L.swim.done);
      case 'cook': return !!(L.cook && L.cook.done);
      case 'check': return !!S.checkins[n];
      case 'ankletest': return !!S.ankle.tests[n];
      default: return !!(L.chk && L.chk[key]);
    }
  };
  E.toggle = (n, key, val) => {
    const L = E.day(n); L.chk = L.chk || {};
    const v = val === undefined ? !L.chk[key] : !!val;
    if (v) L.chk[key] = Date.now(); else delete L.chk[key];
    E.save();
    return v;
  };
  E.score = n => { const it = E.items(n); if (!it.length) return { done: 0, total: 0, pct: 0, xp: 0 }; let d = 0, xp = 0; it.forEach(i => { if (E.done(n, i.key)) { d++; xp += i.xp; } }); return { done: d, total: it.length, pct: d / it.length, xp }; };
  E.lockedIn = n => { const s = E.score(n); return s.total > 0 && s.pct >= 0.8; };
  E.xp = () => { let x = 0; for (let n = 1; n <= 84; n++) x += E.score(n).xp; x += E.prs().length * D.XP.pr; return x; };
  E.level = xp => {
    let i = 0; while (i < D.LEVELS.length - 1 && xp >= D.LEVELS[i + 1][1]) i++;
    const cur = D.LEVELS[i], nxt = D.LEVELS[i + 1];
    return { i, bar: cur[0], next: nxt ? nxt[0] : null, from: cur[1], to: nxt ? nxt[1] : cur[1], pct: nxt ? (xp - cur[1]) / (nxt[1] - cur[1]) : 1 };
  };
  E.plates = kg => { const side = (kg - 20) / 2, r = []; let left = side; [[25, 'red'], [20, 'blue'], [15, 'yellow'], [10, 'green'], [5, 'white']].forEach(([w, c]) => { while (left >= w - 1e-9) { r.push([w, c]); left -= w; } }); return r; };
  E.streak = () => {
    const t = E.clampN(E.todayN());
    if (E.todayN() < 1) return 0;
    let n = E.lockedIn(t) ? t : t - 1, c = 0;
    while (n >= 1 && E.lockedIn(n)) { c++; n--; }
    return c;
  };
  E.bestStreak = () => { let b = 0, c = 0; const t = Math.min(84, E.todayN()); for (let n = 1; n <= t; n++) { if (E.lockedIn(n)) { c++; b = Math.max(b, c); } else c = 0; } return b; };
  E.counts = () => {
    let gyms = 0, swims = 0, cooks = 0, meals = 0, locked = 0, bedRun = 0, bedBest = 0;
    for (let n = 1; n <= 84; n++) {
      const L = S.log[n] || {};
      if (L.gym && L.gym.done) gyms++;
      if (L.swim && L.swim.done) swims++;
      if (L.cook && L.cook.done) cooks++;
      ['m1', 'm2', 'm3', 'm4'].forEach(m => { if (L.chk && L.chk[m]) meals++; });
      if (E.lockedIn(n)) locked++;
      if (L.chk && L.chk.bed) { bedRun++; bedBest = Math.max(bedBest, bedRun); } else bedRun = 0;
    }
    return { gyms, swims, cooks, meals, locked, bedBest };
  };
  const computeBadges = (c, best, prs, today) => {
    const got = {};
    const L1 = Object.keys(S.log).map(Number).filter(n => S.log[n].gym && S.log[n].gym.done);
    if (L1.length) got.day1 = Math.min.apply(null, L1);
    for (let w = 1; w <= 12; w++) {
      let ok = true, any = false;
      for (let n = (w - 1) * 7 + 1; n <= w * 7; n++) { const k = E.kind(n); if (k === 'R') continue; any = true; if (!E.done(n, k === 'A' || k === 'B' ? 'gym' : 'swim')) ok = false; }
      if (ok && any) { got.week = w * 7; break; }
    }
    if (best >= 7) got.streak7 = 1;
    if (best >= 14) got.streak14 = 1;
    if (Object.keys(S.swim).some(d => S.swim[d].pace)) got.lane = 1;
    if (Object.keys(S.ankle.tests).some(d => S.ankle.tests[d].pass)) got.cleared = 1;
    if (c.cooks >= 5) got.batch = 1;
    if (c.meals >= 100) got.meals = 1;
    if (prs.length >= 10) got.pr = 1;
    if (Object.keys(S.checkins).length >= 3) got.check = 1;
    if (c.swims >= 12) got.swimmer = 1;
    if (c.bedBest >= 7) got.early = 1;
    if (c.locked >= 66) got.auto = 1;
    if (c.gyms >= 30) got.iron = 1;
    const t = Math.min(84, today);
    if (t >= 1 && E.checkin(t).verdict === 'finish') got.finish = 1;
    if (today >= 84 && (S.log[84] || S.checkins[84])) got.d84 = 1;
    return got;
  };
  // Single 84-day pass for Me tab and reward checks instead of walking 1..84 five separate times.
  E.summary = () => {
    const today = E.todayN(), tClamp = E.clampN(today), tMax = Math.min(84, today);
    let xp = 0, gyms = 0, swims = 0, cooks = 0, meals = 0, locked = 0, bedRun = 0, bedBest = 0;
    let bestStreak = 0, run = 0;
    const lockedArr = new Array(85);
    for (let n = 1; n <= 84; n++) {
      const sc = E.score(n);
      xp += sc.xp;
      const isLock = sc.total > 0 && sc.pct >= 0.8;
      lockedArr[n] = isLock;
      const L = S.log[n] || {};
      if (L.gym && L.gym.done) gyms++;
      if (L.swim && L.swim.done) swims++;
      if (L.cook && L.cook.done) cooks++;
      if (L.chk) {
        if (L.chk.m1) meals++;
        if (L.chk.m2) meals++;
        if (L.chk.m3) meals++;
        if (L.chk.m4) meals++;
        if (L.chk.bed) { bedRun++; if (bedRun > bedBest) bedBest = bedRun; } else bedRun = 0;
      } else bedRun = 0;
      if (isLock) locked++;
      if (n <= tMax) {
        if (isLock) { run++; if (run > bestStreak) bestStreak = run; } else run = 0;
      }
    }
    const prs = E.prs();
    xp += prs.length * D.XP.pr;
    let streak = 0;
    if (today >= 1) {
      let n = lockedArr[tClamp] ? tClamp : tClamp - 1;
      while (n >= 1 && lockedArr[n]) { streak++; n--; }
    }
    const counts = { gyms, swims, cooks, meals, locked, bedBest };
    const badges = computeBadges(counts, bestStreak, prs, today);
    return { xp, counts, streak, bestStreak, prs, badges };
  };
  E.badges = () => computeBadges(E.counts(), E.bestStreak(), E.prs(), E.todayN());
  E.newBadges = sum => {
    const got = sum ? sum.badges : E.badges(), fresh = [];
    Object.keys(got).forEach(id => { if (!S.badges[id]) { S.badges[id] = Math.max(1, Math.min(84, E.todayN())); fresh.push(id); } });
    if (fresh.length) E.save();
    return fresh;
  };

  /* ---------- timers (survive restarts + native Android alarms) ---------- */
  const schedNative = t => {
    const b = bridge();
    if (b && b.scheduleTimer && t && t.id && !t.fired && t.end > Date.now()) {
      try { b.scheduleTimer(String(t.id), String(t.label || 'Timer'), String(t.next || ''), Math.round(t.end), !!S.sound, !!S.haptics); } catch (e) { /* ignore */ }
    }
  };
  const cancelNative = id => {
    const b = bridge();
    if (b && b.cancelTimer && id) {
      try { b.cancelTimer(String(id)); } catch (e) { /* ignore */ }
    }
  };
  E.scheduleNative = (id, label, sub, endMs) => schedNative({ id, label, next: sub || '', end: endMs });
  E.cancelNative = cancelNative;
  E.syncTimers = () => { (S.timers || []).forEach(t => { if (t && !t.fired && t.end > Date.now()) schedNative(t); }); };
  // Keep unfired timers (up to 6 h overdue) until tick() alerts them; prune fired timers 60 s after firing.
  E.timers = now => {
    const cur = now === undefined ? Date.now() : now;
    S.timers = (S.timers || []).filter(t => t && typeof t.end === 'number' && ((!t.fired && t.end > cur - 21600000) || (t.firedAt || t.end) > cur - 60000));
    return S.timers;
  };
  E.addTimer = (label, secs, kind, next) => {
    const now = Date.now();
    const t = { id: 't' + now + Math.floor(Math.random() * 999), label, next: next || '', end: now + secs * 1000, dur: secs, kind: kind || 'k' };
    E.timers(now).push(t); E.save(); schedNative(t); return t;
  };
  E.dropTimer = id => { S.timers = (S.timers || []).filter(t => t.id !== id); cancelNative(id); E.save(); };
  E.getRestTimer = now => E.timers(now).find(t => t.id === 'rest') || null;
  E.setRestTimer = (secs, next, now) => {
    const cur = now === undefined ? Date.now() : now;
    S.timers = (S.timers || []).filter(t => t.id !== 'rest');
    const t = { id: 'rest', label: 'Rest', next: next || '', end: cur + secs * 1000, dur: secs, kind: 'rest' };
    S.timers.push(t); E.save(); schedNative(t); return t;
  };
  E.adjustRestTimer = (deltaSecs, now) => {
    const cur = now === undefined ? Date.now() : now;
    const t = E.getRestTimer(cur);
    if (!t) return null;
    const base = deltaSecs > 0 ? Math.max(t.end, cur) : t.end;
    t.end = base + deltaSecs * 1000;
    t.dur = Math.max(5, Math.ceil(Math.max(t.dur + deltaSecs, (t.end - cur) / 1000)));
    if (t.end > cur) { t.fired = false; delete t.firedAt; schedNative(t); }
    else cancelNative('rest');
    E.save(); return t;
  };
  E.clearRestTimer = () => { E.dropTimer('rest'); };

  G.ENG = E;
})(window);
