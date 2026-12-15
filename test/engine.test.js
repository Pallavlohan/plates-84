const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
require('../web/data.js'); require('../web/engine.js');
const E = ENG, D = PLAN;
E.load();
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
// calendar
const kinds = []; for (let n = 1; n <= 14; n++) kinds.push(E.kind(n));
console.log('days1-14', kinds.join(' '));
ok(kinds.join('') === 'ASHRBSEARBSHRASEBR', 'pattern');
ok(E.fmtDate(1, true) === 'Mon, Dec 7', 'date1 ' + E.fmtDate(1, true));
ok(E.fmtDate(84) === 'Feb 28', 'date84 ' + E.fmtDate(84));
ok(E.holiday(19) === 'Christmas Day' && E.holiday(20) === 'Boxing Day' && E.holiday(26) === "New Year's Day", 'holidays');
ok(E.isTestDay(83) && E.kind(83) === 'B', 'test day 83 ' + E.kind(83));
ok(E.isSwimTest(2) && E.isSwimTest(37) && E.isSwimTest(79), 'swim tests');
ok(E.isWaistDay(3) && E.isWaistDay(10) && !E.isWaistDay(7), 'waist days');
console.log('batch day3', JSON.stringify(E.batchFor(3)), 'day7', JSON.stringify(E.batchFor(7)), 'day84', JSON.stringify(E.batchFor(84)));
ok(E.batchFor(3).days === 4 && E.batchFor(7).days === 3, 'batch sizes');
console.log('power slots wk1', [1,4,6].map(E.powerSlot).join(','), 'wk2', [8,11,13].map(E.powerSlot).join(','));
// workouts
const w1 = E.workout(1); console.log('W1 A:', w1.items.map(i => i.exs.map(e => `${e.key}:${e.id} ${e.sets}x${e.lo}-${e.hi} rir${e.rir} sug ${e.sug.w}${e.sug.u}`).join(' | ')).join('\n  '));
const w36 = E.workout(36); console.log('W6 (day36', E.kind(36) + '):', w36.items.map(i => i.exs.map(e => `${e.key}:${e.id} ${e.sets}x rir${e.rir}`).join(' | ')).join('; '), 'jog', w36.jog);
const w50 = E.workout(50); console.log('W8 (day50', E.kind(50) + '):', w50.items.map(i => i.exs.map(e => `${e.id} ${e.sets}x${e.lo}-${e.hi} rir${e.rir}`).join(' | ')).join('; '));
const w78 = E.workout(78); console.log('W12 (day78', E.kind(78) + '):', w78.items.map(i => i.exs.map(e => `${e.id} ${e.sets}x rir${e.rir}`).join(' | ')).join('; '));
ok(w36.items[0].exs[0].sets === 2 && w36.items[4].exs[0].sets === 1, 'deload sets');
ok(w78.items[0].exs[0].sets === 2 && w78.items[4].exs[0].sets === 1, 'taper sets');
console.log('power wk1 d1', JSON.stringify(E.powerList(1).map(p => p.id)), 'd6', JSON.stringify(E.powerList(6)));
console.log('power wk5 d29 (no ankle test)', JSON.stringify(E.powerList(29).map(p => p.id + (p.locked ? '(locked)' : ''))));
S = E.S(); S.ankle.tests[28] = { pass: true }; 
console.log('power wk5 after pass', JSON.stringify(E.powerList(29).map(p => p.id)), 'wk8 s1', JSON.stringify(E.powerList(50).map(p => p.id)), 'wk8 s2', JSON.stringify(E.powerList(53).map(p => p.id)));
S.ankle.jog = { 36: 0, 41: 1 };
console.log('wk8 s1 sprints ok', JSON.stringify(E.powerList(50).map(p => p.id)), 'wk11', JSON.stringify(E.powerList(71).map(p => p.id)));
// progression
S.hist.legpress = [{ d: 1, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 60, r: 10, rir: 3 }, { w: 60, r: 9, rir: 3 }, { w: 60, r: 8, rir: 3 }] }];
let s = E.suggest('legpress', 8, 8, 12, 2); console.log('after 10,9,8 ->', s.w, s.why); ok(s.w === 60, 'keep');
S.hist.legpress.push({ d: 8, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 60, r: 12, rir: 2 }, { w: 60, r: 12, rir: 2 }, { w: 60, r: 12, rir: 2 }] });
s = E.suggest('legpress', 13, 8, 12, 2); console.log('after 12,12,12 ->', s.w, s.why); ok(s.w === 65, 'add');
s = E.suggest('legpress', 50, 6, 10, 1); console.log('peak shift ->', s.w, s.why);
s = E.suggest('inclinedb', 1, 8, 12, 3); console.log('first inclinedb ->', s.w, s.u, s.why);
// check-in
for (let n = 1; n <= 28; n++) E.day(n).w = 90 - n * 0.03;
E.day(3).waist = 96; E.day(17).waist = 95.9; E.day(24).waist = 95.8;
let c = E.checkin(14); console.log('ci14', c.verdict, c.rate && c.rate.toFixed(3));
c = E.checkin(28); console.log('ci28', c.verdict, c.rate && c.rate.toFixed(3), 'wd', c.wd);
ok(c.verdict === 'cut', 'cut verdict');
for (let n = 1; n <= 28; n++) E.day(n).w = 90 - n * 0.1;
c = E.checkin(28); console.log('ci28 fast', c.verdict, c.rate.toFixed(3)); ok(c.verdict === 'boost', 'boost');
// macros, rice, levels
console.log('macros d1', JSON.stringify(E.dayMacros(1)), 'd8', JSON.stringify(E.dayMacros(8)));
S.riceLvl = -1; console.log('rice lvl -1', E.rice(0), E.rice(1), E.riceWater(0)); ok(E.rice(0) === 590 && E.rice(1) === 440, 'rice cut');
S.riceLvl = 1; ok(E.rice(0) === 910 && E.rice(1) === 680, 'rice boost'); S.riceLvl = 0;
console.log('level 0', JSON.stringify(E.level(0)), 'plates 100', JSON.stringify(E.plates(100)), 'plates 200', E.plates(200).map(p => p[0]).join('+'));
console.log('items d3', E.items(3).map(i => i.key).join(','));
console.log('swim d2', JSON.stringify(E.swimPlan(2).parts.map(p => p.what)));
S.swim[2] = { t400: 420, t200: 200, pace: 110 };
console.log('swim d5', JSON.stringify(E.swimPlan(5).parts.map(p => [p.what, p.target]))); console.log('swim d44', JSON.stringify(E.swimPlan(44).parts.map(p => p.what)));
console.log('sessions', [1,2,3,22,28,36,42,83,84].map(n => `${n}:${E.session(n).name}[${E.session(n).tags.join('/')}]`).join(' '));
E.swap(22, 24); console.log('swap 22<->24', E.kind(22), E.kind(24), 'warn', E.swapWarn(22, 23));
// backups: nudge from day 7, then every 14 days
{
  const at = (y, m, d) => new Date(y, m - 1, d, 9);
  E.reset();
  ok(E.backupAge(at(2026, 12, 10)) === null, 'no backup yet gives null age');
  ok(!E.backupDue(6, at(2026, 12, 10)), 'no nudge before day 7');
  ok(E.backupDue(7, at(2026, 12, 10)), 'nudge on day 7 when never backed up');
  E.noteBackup(at(2026, 12, 10));
  ok(E.backupAge(at(2026, 12, 10)) === 0 && E.backupAge(at(2026, 12, 11)) === 1, 'backup age in days');
  ok(!E.backupDue(20, at(2026, 12, 23)), 'no nudge at 13 days');
  ok(E.backupDue(21, at(2026, 12, 24)), 'nudge at 14 days');
  ok(E.backupAge(at(2027, 1, 2)) === 23, 'age spans month boundary');
  E.noteBackup(at(2026, 12, 24));
  ok(!E.backupDue(21, at(2026, 12, 25)), 'nudge clears after a new backup');
  E.replace({ log: {}, start: '2026-12-04' });
  ok(E.backupAge(at(2026, 12, 25)) === null, 'old backups without the field load as never backed up');
  E.reset();
}
// persistence: newest copy wins, unreadable storage falls back to the file, restores are re-shaped
{
  const KEY = 'plates84.v1'; let file = '';
  global.Android = { loadState: () => file, saveState: s => { file = s; } };
  E.reset(); E.S().log[5] = { w: 88 }; E.saveNow();
  ok(JSON.parse(store[KEY]).savedAt > 0 && JSON.parse(file).savedAt === JSON.parse(store[KEY]).savedAt, 'both copies carry the same savedAt');
  const f = JSON.parse(file); f.savedAt += 1000; f.log[6] = { w: 87.5 }; file = JSON.stringify(f);
  E.load();
  ok(E.S().log[6] && E.S().log[6].w === 87.5, 'a newer native file beats stale web storage');
  const w = JSON.parse(store[KEY]); w.savedAt = f.savedAt; w.log[7] = { w: 90 }; store[KEY] = JSON.stringify(w);
  E.load();
  ok(E.S().log[7] && !E.S().log[6], 'equal timestamps keep the web-storage copy');
  const old = JSON.parse(store[KEY]); delete old.savedAt; store[KEY] = JSON.stringify(old); file = '';
  E.load();
  ok(E.S().log[7] && E.S().log[7].w === 90, 'a save without savedAt still loads');
  store[KEY] = '{oops'; file = JSON.stringify(f);
  E.load();
  ok(E.S().log[6] && E.S().log[6].w === 87.5, 'unreadable web storage falls back to the native file');
  ok(store[KEY + '.corrupt'] === '{oops', 'unreadable storage is kept aside, not lost');
  store[KEY] = '[1,2]'; file = '';
  E.load();
  ok(Object.keys(E.S().log).length === 0 && E.S().unit === 'kg', 'a non-object save gives clean defaults');
  delete global.Android; delete store[KEY + '.corrupt']; delete store[KEY];
  E.replace({ log: {}, ankle: {} });
  ok(!E.jumpsPassedBefore(10) && E.S().ankle.tests && E.S().ankle.jog, 'restore: ankle without tests is repaired');
  E.replace({ log: {}, ankle: null, swaps: 'x', unit: 'stone', start: 'soon', lastBackup: 'never' });
  ok(!E.jumpsPassedBefore(10) && E.kind(5) && E.S().unit === 'kg' && E.S().start === D.START && E.S().lastBackup === null, 'restore: wrong types and bad values are replaced');
  E.noteBackup(new Date(2026, 11, 20, 9)); E.S().lastBackup = '2026-12-25';
  ok(E.backupAge(new Date(2026, 11, 20, 9)) === 0, 'a backup dated in the future (clock moved) counts as today');
  E.reset();
}
// removeSet removes only the chosen set, preserving later sets
{
  E.reset();
  E.saveExercise(1, 'legpress', { d: 1, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 60, r: 10 }, { w: 60, r: 9 }, { w: 60, r: 8 }] });
  E.removeSet(1, 'legpress', 0);
  const h = E.history('legpress');
  ok(h.length === 1 && h[0].sets.length === 2 && h[0].sets[0].r === 9 && h[0].sets[1].r === 8, 'removeSet drops only the target index');
  E.removeSet(1, 'legpress', 0);
  E.removeSet(1, 'legpress', 0);
  ok(E.history('legpress').length === 0, 'removing the last set drops the empty day record');
  E.reset();
}
// e1rm: exact at 0 and 1, linear through 10, tapered above 10, paired inverse
{
  ok(E.e1rm(100, 0) === 0 && E.e1rm(0, 10) === 0 && E.e1rm(-50, 8) === 0, 'e1rm returns 0 for non-positive weight or reps');
  ok(Math.abs(E.e1rm(100, 1) - 100) < 1e-9, 'e1rm at 1 rep equals the lifted weight');
  ok(Math.abs(E.e1rm(100, 10) - 130) < 1e-9, 'e1rm at 10 reps is 1.30x');
  ok(E.e1rm(60, 12) > E.e1rm(60, 10) && E.e1rm(60, 15) > E.e1rm(60, 12), 'e1rm stays strictly increasing across 10-15 reps');
  ok(E.e1rm(60, 20) < E.e1rm(80, 6), 'high-rep light pump (60x20) cannot beat heavy work (80x6)');
  ok(E.e1rm(100, 30) < 142.1, 'e1rm is asymptotically capped above 10 reps');
  ok(Math.abs(E.weightFor(E.e1rm(60, 14), 14) - 60) < 1e-6, 'weightFor is the exact inverse of e1rm');
  ok(E.sessionE1({ u: 'kg', sets: [] }) === 0, 'sessionE1 handles empty sets safely');
  // High-rep spam 20 -> 30 reps at same light weight should not farm PRs
  E.reset();
  E.saveExercise(1, 'legcurl', { d: 1, u: 'kg', lo: 10, hi: 15, target: 3, sets: [{ w: 30, r: 20 }] });
  E.saveExercise(6, 'legcurl', { d: 6, u: 'kg', lo: 10, hi: 15, target: 3, sets: [{ w: 30, r: 30 }] });
  ok(E.prs().length === 0, 'spamming 20 to 30 light reps does not trigger a fake PR');
  // Peak shift from 60x12 RIR 2 to 6-10 RIR 1 still suggests heavier weight
  E.saveExercise(48, 'legpress', { d: 48, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 60, r: 12, rir: 2 }] });
  ok(E.suggest('legpress', 50, 6, 10, 1).w === 65, 'peak shift still bumps 60x12@2 to 65 kg');
  // 0 kg baseline does not count as a lift down 5%+
  E.saveExercise(10, 'rdl', { d: 10, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 0, r: 10 }] });
  E.saveExercise(22, 'rdl', { d: 22, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 0, r: 10 }] });
  ok(E.liftsDown(25) === 0, 'zero baseline weight is not flagged as a 5% drop');
  E.reset();
}
// timers: native alarm sync, overdue unfired timers kept until alerted, +15s overtime rest fix
{
  const sched = [], canc = [];
  global.Android = {
    scheduleTimer: (id, label, sub, end, sound, haptics) => sched.push({ id, label, sub, end, sound, haptics }),
    cancelTimer: id => canc.push(id),
  };
  E.reset();
  const t = E.addTimer('Soya boil', 600, 'k');
  ok(sched.length === 1 && sched[0].id === t.id && sched[0].label === 'Soya boil', 'addTimer schedules native alarm');
  // Simulate returning 120s after expiry without having fired yet
  t.end = Date.now() - 120000;
  ok(E.timers().some(x => x.id === t.id), 'overdue unfired timer is kept for alerting (>60s)');
  t.fired = true; t.firedAt = Date.now() - 70000;
  ok(!E.timers().some(x => x.id === t.id), 'fired timer older than 60s is pruned');
  // Rest timer persists in S.timers and +15s while overtime adds from now (not stale past end)
  const now = Date.now();
  const r = E.setRestTimer(90, 'Next: Leg press, set 2', now);
  ok(r.id === 'rest' && sched[sched.length - 1].id === 'rest' && sched[sched.length - 1].sub === 'Next: Leg press, set 2', 'rest timer schedules native alarm');
  r.end = now - 20000; r.fired = true; r.firedAt = now - 20000;
  const r2 = E.adjustRestTimer(15, now);
  ok(r2 && r2.end === now + 15000 && !r2.fired, '+15s after overtime adds 15s from now and clears fired');
  E.clearRestTimer();
  ok(!E.getRestTimer(now) && canc.includes('rest'), 'clearRestTimer drops rest and cancels native alarm');
  delete global.Android;
  E.reset();
}
// summary matches individual xp/counts/streak/bestStreak/prs/badges in one 84-day pass
{
  const fs = require('fs');
  const st30 = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'state30.json'), 'utf8'));
  E.replace(st30);
  const sum = E.summary();
  ok(sum.xp === E.xp(), 'summary.xp matches E.xp()');
  ok(sum.streak === E.streak() && sum.bestStreak === E.bestStreak(), 'summary streaks match');
  ok(JSON.stringify(sum.counts) === JSON.stringify(E.counts()), 'summary.counts matches');
  ok(sum.prs.length === E.prs().length, 'summary.prs matches');
  ok(JSON.stringify(sum.badges) === JSON.stringify(E.badges()), 'summary.badges matches');
  E.reset();
}
// convertWeight and cross-unit stall detection
{
  ok(E.convertWeight(60, 'kg', 'lb') === 132.5, '60 kg converts to 132.5 lb');
  ok(E.convertWeight(135, 'lb', 'kg') === 61, '135 lb converts to 61 kg');
  ok(E.convertWeight(0, 'kg', 'lb') === 0, '0 kg stays 0');
  E.reset();
  E.saveExercise(1, 'legpress', { d: 1, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 60, r: 10 }, { w: 60, r: 10 }, { w: 60, r: 9 }] });
  E.saveExercise(6, 'legpress', { d: 6, u: 'lb', lo: 8, hi: 12, target: 3, sets: [{ w: 132.5, r: 10 }, { w: 132.5, r: 9 }, { w: 132.5, r: 9 }] });
  E.saveExercise(11, 'legpress', { d: 11, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 60, r: 10 }, { w: 60, r: 9 }, { w: 60, r: 9 }] });
  ok(!!E.suggest('legpress', 15, 8, 12, 2).stall, 'stall detection works across equivalent kg/lb sessions');
  E.reset();
}
// mealMacros reflects Day 8+ chia and active riceLvl consistently
{
  E.reset();
  ok(E.mealMacros(1, 1).kcal === 590 && E.mealMacros(1, 8).kcal === 620, 'Meal 1 reflects Day 8 chia ramp');
  E.S().riceLvl = -1;
  const m2 = E.mealMacros(2, 10), m4 = E.mealMacros(4, 10);
  ok(m2.kcal === 699 && m4.kcal === 743 && m2.riceG + m4.riceG === 150, 'Meal 2 and 4 split Cut Toggle rice (-40 g/day)');
  E.S().riceLvl = 1;
  ok(E.mealMacros(2, 10).riceG + E.mealMacros(4, 10).riceG === 230, 'Meal 2 and 4 split Fuel Boost rice (+40 g/day)');
  E.reset();
}
// session stats, records, metric series and the workout log
{
  E.reset();
  E.saveExercise(1, 'legpress', { d: 1, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 60, r: 10 }, { w: 60, r: 9 }, { w: 60, r: 8 }] });
  E.saveExercise(8, 'legpress', { d: 8, u: 'lb', lo: 8, hi: 12, target: 3, sets: [{ w: 143.3, r: 12 }, { w: 143.3, r: 12 }, { w: 143.3, r: 11 }] });
  E.saveExercise(1, 'inclinedb', { d: 1, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 10, r: 12 }, { w: 10, r: 10 }] });
  const st = E.sessionStats('legpress', E.history('legpress')[0]);
  ok(st.top === 60 && st.vol === 60 * 27 && st.reps === 27 && st.sets === 3 && st.bestSet === 600, 'sessionStats legpress day 1 ' + JSON.stringify(st));
  const db = E.sessionStats('inclinedb', E.history('inclinedb')[0]);
  ok(db.vol === 10 * 22 * 2 && db.bestSet === 240, 'per-hand lifts count both hands ' + JSON.stringify(db));
  const ser = E.metricSeries('legpress', 'top');
  ok(ser.length === 2 && ser[0][0] === 1 && Math.abs(ser[1][1] - 65) < 0.1, 'metricSeries converts lb to kg ' + JSON.stringify(ser));
  const rec = E.records('legpress');
  ok(rec.top.d === 8 && rec.vol.d === 8 && rec.e1.d === 8, 'records pick the best day ' + JSON.stringify(rec));
  ok(JSON.stringify(E.records('legcurl')) === '{}', 'no records without history');
  E.day(1).gym = { start: 1000, end: 1000 + 63 * 60000, done: true };
  const log = E.workoutLog();
  ok(log.length === 2 && log[0].n === 8 && log[1].n === 1, 'workoutLog newest first ' + log.map(w => w.n));
  ok(log[1].exs.length === 2 && log[1].sets === 5 && log[1].mins === 63 && log[1].done && log[1].k === 'A', 'workoutLog day 1 totals ' + JSON.stringify(log[1].sets));
  ok(log[0].prs === 1 && log[0].mins === 0, 'workoutLog counts PRs and missing clock');
  E.reset();
}
// every lift has a how-to: valid muscle keys, numbered steps, common mistakes
{
  require('../web/body.js');
  const keys = Body.keys;
  Object.keys(D.EX).forEach(id => {
    const x = D.EX[id];
    ok(Array.isArray(x.prim) && x.prim.length && x.prim.every(k => keys.includes(k)), id + ' has valid primary muscles ' + x.prim);
    ok(Array.isArray(x.sec) && x.sec.every(k => keys.includes(k) && !x.prim.includes(k)), id + ' has valid secondary muscles ' + x.sec);
    ok(Array.isArray(x.steps) && x.steps.length >= 4, id + ' has steps');
    ok(Array.isArray(x.mist) && x.mist.length >= 2, id + ' has common mistakes');
  });
  ok(Body.map(['quads'], ['hams']).includes('class="mp"'), 'muscle map marks primary muscles');
}
// plate calculator, warm-up sets, workout muscles
{
  const a = E.plateLoad(60, 'kg');
  ok(a.side === 30 && JSON.stringify(a.plates) === '[25,5]' && a.left === 0, 'plates-only 60 kg = 25 + 5 a side ' + JSON.stringify(a));
  const b = E.plateLoad(100, 'kg', 20);
  ok(b.side === 40 && JSON.stringify(b.plates) === '[25,15]', 'barbell 100 kg = 25 + 15 a side ' + JSON.stringify(b));
  const c = E.plateLoad(135, 'lb', 45);
  ok(JSON.stringify(c.plates) === '[45]' && c.left === 0, '135 lb = one 45 a side');
  const d = E.plateLoad(63, 'kg');
  ok(d.left > 0 && d.left < 2.5, 'odd weight reports what cannot be loaded ' + JSON.stringify(d));
  ok(E.plateLoad(10, 'kg', 20).low, 'below the bar is flagged');
  const w1 = E.warmupSets(60, 'kg', 'leg', true);
  ok(JSON.stringify(w1) === '[{"w":30,"r":6},{"w":45,"r":3}]', 'first lift ramps half x6 then 3/4 x3 ' + JSON.stringify(w1));
  const w2 = E.warmupSets(80, 'lb', 'upper', false);
  ok(w2.length === 1 && w2[0].w === 50 && w2[0].r === 5, 'later big lift gets one 60% primer ' + JSON.stringify(w2));
  ok(E.warmupSets(15, 'lb', 'small', false).length === 0, 'small lifts get no warm-up sets');
  ok(E.warmupSets(0, 'kg', 'leg', true).length === 0, 'no warm-up with no weight');
  E.reset();
  E.saveExercise(1, 'legpress', { d: 1, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 60, r: 10 }] });
  E.saveExercise(1, 'pulldown', { d: 1, u: 'kg', lo: 8, hi: 12, target: 3, sets: [{ w: 35, r: 10 }] });
  const m = E.workoutMuscles(1);
  ok(m.prim.includes('quads') && m.prim.includes('lats') && m.sec.includes('biceps') && !m.sec.includes('quads'), 'workoutMuscles merges lifts ' + JSON.stringify(m));
  ok(E.workoutMuscles(2).prim.length === 0, 'no muscles on a day with no sets');
  E.reset();
}
{
  // pinned exercise notes
  E.reset();
  ok(E.note('legpress') === '', 'no note by default');
  ok(E.setNote('legpress', '  Seat   7,\n feet high ') === 'Seat 7, feet high' && E.note('legpress') === 'Seat 7, feet high', 'note is trimmed and single-spaced');
  ok(E.setNote('row', 'x'.repeat(300)).length === E.NOTE_MAX, 'note is capped');
  E.setNote('legpress', '   '); ok(E.note('legpress') === '' && !('legpress' in E.S().notes), 'blank note removes it');
  E.replace({ onboarded: true }); ok(E.S().notes && typeof E.S().notes === 'object', 'old backups without notes still load');
  E.replace({ notes: 'bad' }); ok(E.note('row') === '', 'a broken notes field is reset');
  // live session
  E.reset();
  const now = Date.now();
  ok(E.liveSession(now) === null, 'no live session on a fresh state');
  E.day(5).gym = { start: now - 20 * 60000, step: 3 };
  let ls = E.liveSession(now); ok(ls && ls.n === 5 && ls.kind === 'gym' && ls.step === 3, 'started gym is live ' + JSON.stringify(ls));
  E.day(5).gym.done = true; ok(E.liveSession(now) === null, 'finished gym is not live');
  E.day(6).cook = { start: now - 6 * 3600000 }; ok(E.liveSession(now) === null, 'stale session is ignored');
  E.day(7).cook = { start: now - 60000 }; ls = E.liveSession(now); ok(ls && ls.kind === 'cook' && ls.n === 7, 'started cook is live');
  E.reset();
}
console.log(fails ? `${fails} FAILURES` : 'ALL OK');
