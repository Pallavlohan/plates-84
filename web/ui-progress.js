/* Plates 84 — Progress tab: level, stats, workouts, body and badges; settings behind the gear.
   Also the badge, check-in, ankle-test, swim-test, timers and Day 1 sheets, and backup and restore. */
(function (G) {
  'use strict';
  const D = G.PLAN, E = G.ENG, U = G.U;
  const S = () => E.S();
  const esc = U.esc, mmss = U.mmss;
  const PCOLS = ['red', 'blue', 'yellow', 'green', 'white'];
  const markCls = m => (m.length > 3 ? 'bm-s' : m.length > 2 ? 'bm-m' : 'bm-l');

  /* ================= PROGRESS ================= */
  U.barbell = kg => {
    const pl = E.plates(kg), H = { 25: 92, 20: 88, 15: 80, 10: 72, 5: 54 }, Wd = { 25: 13, 20: 12, 15: 11, 10: 10, 5: 8 };
    let R = '', Lf = '', off = 0;
    pl.forEach(([w, c]) => {
      const h = H[w], wd = Wd[w], y = (100 - h) / 2;
      R += `<rect x="${258 + off}" y="${y}" width="${wd}" height="${h}" rx="3" fill="${U.ACC[c]}"/>`;
      Lf += `<rect x="${62 - off - wd}" y="${y}" width="${wd}" height="${h}" rx="3" fill="${U.ACC[c]}"/>`;
      off += wd + 2;
    });
    return `<svg viewBox="0 0 320 100" role="img" aria-label="Barbell loaded to ${kg} kg"><rect x="4" y="45" width="312" height="10" rx="4" fill="#8A95A8"/><rect x="74" y="47" width="172" height="6" rx="3" fill="#5E6A7E"/><rect x="64" y="37" width="9" height="26" rx="2" fill="#B9C2CF"/><rect x="247" y="37" width="9" height="26" rx="2" fill="#B9C2CF"/>${Lf}${R}</svg>`;
  };
  const SUBS = [['workouts', 'Workouts'], ['body', 'Body'], ['badges', 'Badges']];
  U.V.progress = () => {
    if (!SUBS.some(s => s[0] === U.sub.progress)) U.sub.progress = 'workouts';
    const sum = E.summary(), xp = sum.xp, lv = E.level(xp), c = sum.counts, got = sum.badges;
    const stat = (v, lb, of) => `<div class="stat"><div class="num">${v}${of ? `<span class="stat-of">/${of}</span>` : ''}</div><div class="lb">${lb}</div></div>`;
    const body = { workouts: progWorkouts, body: progBody, badges: progBadges }[U.sub.progress];
    return `<div class="page progress"><div class="top"><h1>Progress</h1><button class="ib" data-a="sheet" data-v="settings" aria-label="Settings">${U.I.gear}</button></div>
      <div class="lvl"><div class="row-flex"><div class="grow"><div class="xs mu">Your bar is loaded to</div><div class="bw">${lv.bar} kg</div></div><div class="lvl-r"><div class="num lvl-n">Level ${lv.i + 1}</div><div class="xs mu">of ${D.LEVELS.length}</div></div></div>
        ${U.barbell(lv.bar)}
        <div class="xpbar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div>
        <div class="row-flex xs mu lvl-foot"><span class="grow">${U.fmtK(xp)} kg of checks and PRs</span><span>${lv.next ? `${U.fmtK(lv.to - xp)} more for ${lv.next} kg` : 'Fully loaded'}</span></div></div>
      <div class="stats">${stat(sum.streak, 'day streak')}${stat(sum.bestStreak, 'best streak')}${stat(c.locked, 'locked-in days')}${stat(c.gyms, 'gym sessions', 36)}${stat(c.swims, 'swims', 24)}${stat(sum.prs.length, 'PRs')}</div>
      <p class="sm mu pg-line">${c.cooks} cook days · ${c.meals} meals logged · ${Object.keys(got).length}/${D.BADGES.length} badges</p>
      <div class="pg-seg">${U.seg('progress', SUBS)}</div>${body(got)}</div>`;
  };

  function progWorkouts() {
    const wl = E.workoutLog();
    return `<div class="sec"><div class="sec-h"><h2>Recent workouts</h2>${wl.length > 4 ? '<button class="linkbtn" data-a="sheet" data-v="workouts">See all</button>' : ''}</div>${wl.length ? `<div class="list">${wl.slice(0, 4).map(U.workoutRow).join('')}</div>` : '<div class="empty">Your finished gym sessions show up here, with time, sets, volume and PRs.</div>'}</div>
      <div class="sec"><h2>Big lifts, estimated max</h2><div class="list">${E.BIG_LIFTS.map(id => { const h = E.history(id), e0 = h.length ? E.sessionE1(h[0]) : 0, e1 = h.length ? E.sessionE1(h[h.length - 1]) : 0; return `<div class="li" role="button" tabindex="0" data-a="sheet" data-v="ex" data-arg="${id}|${E.clampN(E.todayN())}"><div class="grow"><div class="t">${esc(D.EX[id].short)}</div><div class="s">${h.length ? `${U.f1(e0)} kg on Day ${h[0].d}, now ${U.f1(e1)} kg` : 'No sessions yet'}</div></div>${h.length > 1 && e0 > 0 ? `<span class="num pg-pct ${e1 >= e0 ? 'ok' : 'bad'}">${e1 >= e0 ? '+' : ''}${Math.round((e1 / e0 - 1) * 100)}%</span>` : ''}${U.I.chev}</div>`; }).join('')}</div><p class="xs mu pg-foot">Estimated max in kg, tapered above 10 reps so high-rep sets don’t inflate it.</p></div>`;
  }
  function progBody() {
    const ws = E.weights(), avg = ws.map(p => [p[0], E.avg7(p[0])]).filter(p => p[1] !== null);
    const waists = []; for (let n = 1; n <= 84; n++) { const x = S().log[n] && S().log[n].waist; if (typeof x === 'number') waists.push([n, x]); }
    const w0 = E.startWaist(), t = E.todayN();
    const tests = Object.keys(S().swim).map(Number).sort((a, b) => a - b).filter(d => S().swim[d].pace);
    return `<div class="sec"><h2>Body weight</h2>${ws.length ? U.lineChart(ws, { dots: true, avg: avg.length > 1 ? avg : null, goal: D.FINISH.kg, goalLab: 'Finish 86.0', x0: 1, x1: Math.max(14, ws[ws.length - 1][0]) }) : '<div class="chart"><div class="empty">Weigh in each morning on the Today tab. The yellow line is your 7-day average.</div></div>'}</div>
      <div class="sec"><h2>Waist</h2>${waists.length ? U.lineChart(waists, { goal: w0 !== null ? w0 - 5 : undefined, goalLab: 'Finish line', col: 'var(--blue)', x0: 1, x1: Math.max(14, waists[waists.length - 1][0]) }) : '<div class="chart"><div class="empty">Measured at the navel on the first rest day of each week.</div></div>'}</div>
      <div class="sec"><h2>Check-ins</h2>${D.CHECKINS.map(n => { const r = S().checkins[n]; return `<div class="ci-row" role="button" tabindex="0" data-a="sheet" data-v="checkin" data-arg="${n}"><div class="pl white"><span class="num">${n}</span></div><div class="grow"><div class="b">Day ${n}${n === 84 ? ', finish' : ''}</div><div class="xs mu">${r ? `${E.VERDICT[r.verdict][0]}${r.rate !== null && r.rate !== undefined ? `, ${U.f1(r.rate)} kg a week` : ''}${r.applied ? ', applied' : ''}` : n <= t ? 'Due' : E.fmtDate(n, true)}</div></div>${r ? '<span class="tag g">Done</span>' : ''}${U.I.chev}</div>`; }).join('')}</div>
      <div class="sec"><h2>Swim test pace</h2>${tests.length ? `<table class="t"><tbody>${tests.map(d => `<tr><td>Day ${d}</td><td>400 m ${mmss(S().swim[d].t400)}, 200 m ${mmss(S().swim[d].t200)}</td><td class="r num md">${mmss(S().swim[d].pace)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Day 2 sets your first test pace.</div>'}</div>`;
  }
  const progBadges = got => `<div class="sec"><div class="badges">${D.BADGES.map((b, i) => `<div class="bdg ${got[b.id] ? 'on' : 'off'}" role="button" tabindex="0" data-a="sheet" data-v="badge" data-arg="${b.id}"><div class="pl ${PCOLS[i % 5]}"><span class="num ${markCls(b.mark)}">${esc(b.mark)}</span></div>${esc(b.name)}</div>`).join('')}</div></div>`;

  /* settings: everything that used to sit at the bottom of Progress */
  U.SH.settings = () => {
    const age = E.backupAge(new Date());
    return { title: 'Settings', body: `<div class="list">
      <div class="li"><div class="grow"><div class="t">Day 1</div><div class="s">The plan’s start date</div></div><input class="inp st-date" type="date" value="${S().start}" data-in="setStart" aria-label="Day 1 start date"></div>
      <div class="li"><div class="grow"><div class="t">Weights at your gym</div><div class="s">New exercises start in this unit</div></div><div class="seg st-unit" role="tablist">${['kg', 'lb'].map(u => `<button class="${S().unit === u ? 'on' : ''}" data-a="setUnit" data-v="${u}" role="tab" aria-selected="${S().unit === u}">${u}</button>`).join('')}</div></div>
      ${[['sound', 'Sounds', 'Timer alarms and the plate clink'], ['haptics', 'Vibration', 'Buzz at the end of rest and timers'], ['awake', 'Keep the screen on', 'During workouts and cook mode']].map(([k, l, s]) => `<div class="li"><div class="grow"><div class="t">${l}</div><div class="s">${s}</div></div><button class="toggle ${S()[k] ? 'on' : ''}" data-a="setFlag" data-k="${k}" role="switch" aria-checked="${!!S()[k]}" aria-label="${l}"></button></div>`).join('')}
      <div class="li" role="button" tabindex="0" data-a="export"><div class="grow"><div class="t">Back up your data</div><div class="s">${age === null ? 'Never backed up. Saves a JSON file you can restore later' : 'Last backup ' + ({ 0: 'today', 1: 'yesterday' }[age] || age + ' days ago')}</div></div>${U.I.chev}</div>
      <div class="li" role="button" tabindex="0" data-a="import"><div class="grow"><div class="t">Restore from a backup</div><div class="s">Replaces everything in the app</div></div>${U.I.chev}</div>
      <div class="li" role="button" tabindex="0" data-a="resetAll"><div class="grow"><div class="t bad">Reset all data</div><div class="s">Starts the app from scratch</div></div></div></div>
      <div class="dts st-dts">${U.det('gemini', 'What changed from the Gemini plan', `<ul class="bul">${D.CHANGES.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, 'Every change, and why')}</div>
      <p class="xs mu st-ver">Plates 84, version 2.1. Everything stays on your phone.</p>` };
  };

  /* ================= BADGE, BACKUP, CHECK-IN, ANKLE, SWIM TEST, TIMERS ================= */
  U.SH.badge = id => { const b = D.BADGES.find(x => x.id === id), d = S().badges[id], i = D.BADGES.indexOf(b); return { title: esc(b.name), body: `<div style="text-align:center;padding:10px 0 4px"><div class="pl ${['red', 'blue', 'yellow', 'green', 'white'][i % 5]}${d ? '' : ' dim'}" style="width:120px;height:120px;margin:0 auto"><span class="num ${b.mark.length > 3 ? 'd28' : 'd40'}">${esc(b.mark)}</span></div><p class="tx2 md" style="margin-top:14px">${esc(b.how)}</p><p class="mu sm" style="margin-top:6px">${d ? `Earned on Day ${d}.` : 'Not earned yet.'}</p></div>` }; };
  U.A.setUnit = el => { S().unit = el.dataset.v; E.save(); U.refresh(); };
  U.A.setFlag = el => { const k = el.dataset.k; S()[k] = !S()[k]; E.save(); if (k === 'sound' || k === 'haptics') E.syncTimers(); U.refresh(); };
  U.A.setStart = el => { if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { S().start = el.value; E.save(); U.dayN = null; U.refresh(); U.toast(`Day 1 is now ${E.fmtDate(1, true)}`); } };
  U.A.export = () => {
    const json = JSON.stringify(Object.assign({ exported: new Date().toISOString(), app: 'Plates 84' }, S()));
    const name = `plates84-backup-${E.iso(new Date())}.json`;
    if (G.Android && G.Android.exportBackup) { G.Android.exportBackup(json, name); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); G.onExported(true);
  };
  G.onImport = text => {
    if (text === '__TOO_LARGE__') { U.toast('That file is too large to be a Plates 84 backup'); return; }
    try {
      const o = JSON.parse(text);
      if (!o || typeof o !== 'object' || Array.isArray(o) || !o.log || typeof o.log !== 'object') throw new Error('bad');
      const days = Object.keys(o.log).filter(k => +k >= 1 && +k <= 84).length;
      const lifts = o.hist && typeof o.hist === 'object' ? Object.keys(o.hist).length : 0;
      // The stamp is UTC; show the date it was on this phone. Fall back to the stamp's own date if it does not parse.
      const ed = typeof o.exported === 'string' ? new Date(o.exported) : null;
      const exp = ed && !isNaN(ed) ? E.iso(ed) : typeof o.exported === 'string' && /^\d{4}-\d{2}-\d{2}/.test(o.exported) ? o.exported.slice(0, 10) : null;
      const info = `${days} logged day${days === 1 ? '' : 's'}${lifts ? `, ${lifts} lift${lifts === 1 ? '' : 's'}` : ''}${exp ? `, saved ${exp}` : ''}`;
      delete o.exported; delete o.app;
      U.confirm('Restore this backup?', `Backup contains ${info}. This replaces everything currently in the app.`, 'Restore backup', 'Cancel', () => {
        E.replace(o); E.noteBackup(new Date()); U.toast('Backup restored'); U.dayN = null; U.refresh();
      });
    } catch (e) { U.toast('That file isn’t a Plates 84 backup'); }
  };
  G.onExported = ok => { if (ok) { E.noteBackup(new Date()); U.refresh(); } U.toast(ok ? 'Backup saved' : 'Backup not saved'); };
  U.A.import = () => {
    if (G.Android && G.Android.importBackup) { G.Android.importBackup(); return; }
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
    i.onchange = () => { const f = i.files[0]; if (!f) return; if (f.size > 5 * 1024 * 1024) { G.onImport('__TOO_LARGE__'); return; } const r = new FileReader(); r.onload = () => G.onImport(String(r.result)); r.readAsText(f); };
    i.click();
  };
  U.A.resetAll = () => U.confirm('Reset all data?', 'This deletes every log, weight, set and setting in the app. Back up first if you might want it.', 'Reset everything', 'Keep my data', () => { E.reset(); U.dayN = null; U.render(); U.openOv('onboard'); });
  /* ================= CHECK-IN, ANKLE, SWIM TEST, TIMERS ================= */
  U.SH.checkin = arg => {
    const n = +arg, c = E.checkin(n), saved = S().checkins[n], V = E.VERDICT[c.verdict];
    const lvAfter = c.verdict === 'cut' ? S().riceLvl - 1 : c.verdict === 'boost' ? S().riceLvl + 1 : S().riceLvl;
    const row = (l, v) => `<dt>${l}</dt><dd>${v}</dd>`;
    return { title: `Day ${n} ${n === 84 ? 'finish check-in' : 'check-in'}`, body: `
      <dl class="kv">${row('7-day average now', c.now !== null ? `${U.f1(c.now)} kg` : 'not enough weigh-ins')}${row(n === 14 ? 'Week 1 average' : 'Two weeks ago', c.prev !== null ? `${U.f1(c.prev)} kg` : '–')}
      ${row('Rate', c.rate !== null ? `${c.rate >= 0 ? 'losing' : 'gaining'} ${U.f1(Math.abs(c.rate))} kg a week` : '–')}${row('Target band', 'losing 0.25–0.60 kg a week')}
      ${row('Waist', c.wNow !== null ? `${U.f1(c.wNow)} cm${c.wd !== null ? ` (${c.wd > 0 ? '+' : ''}${U.f1(c.wd)} cm)` : ''}` : 'not logged')}${row('Big lifts down 5%+', `${c.down}`)}</dl>
      <div class="note ${c.verdict === 'cut' || c.verdict === 'boost' ? '' : 'g'}" style="margin-top:14px"><b class="md">${V[0]}.</b> ${esc(V[1])}</div>
      ${(c.verdict === 'cut' || c.verdict === 'boost') && !(saved && saved.applied) ? `<p class="sm tx2" style="margin-top:10px">Rice after: ${D.RICE_BASE[0] + D.RICE_PER_LVL[0] * lvAfter} g per 4-day batch, ${D.RICE_BASE[1] + D.RICE_PER_LVL[1] * lvAfter} g per 3-day batch.</p>` : ''}
      ${saved ? `<p class="sm mu" style="margin-top:10px">Saved ${saved.applied ? 'and applied' : ''}: ${E.VERDICT[saved.verdict][0]}.</p>` : ''}
      <div class="row-flex wrap" style="margin-top:14px">
        ${(c.verdict === 'cut' || c.verdict === 'boost') ? `<button class="btn pri grow" data-a="ciSave" data-n="${n}" data-apply="1">Apply ${V[0]}</button>` : ''}
        <button class="btn grow" data-a="ciSave" data-n="${n}" data-apply="0">${c.verdict === 'cut' || c.verdict === 'boost' ? 'Keep things as they are' : 'Save check-in'}</button></div>
      <div class="sec"><h2 class="h3" style="margin-bottom:6px">How it works</h2><p class="sm tx2">${esc(D.CHECK_HOW)}</p><table class="t" style="margin-top:8px"><tbody>${D.CHECK_RULES.map(r => `<tr><td class="b">${esc(r[0])}</td><td>${esc(r[1])}</td></tr><tr><td></td><td class="mu">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>` };
  };
  U.A.ciSave = el => {
    const n = +el.dataset.n, c = E.checkin(n), ap = el.dataset.apply === '1';
    const prev = S().checkins[n];
    if (prev && prev.applied && prev.lvlDelta) S().riceLvl -= prev.lvlDelta;
    let delta = 0;
    if (ap && c.verdict === 'cut') delta = -1;
    if (ap && c.verdict === 'boost') delta = 1;
    S().riceLvl += delta;
    S().checkins[n] = { verdict: c.verdict, rate: c.rate, wd: c.wd, applied: ap, lvlDelta: delta, ts: Date.now() };
    E.save(); U.sfx.done(); U.buzz(30);
    U.toast(ap ? `Applied: rice is now ${E.rice(0)} g per 4-day batch` : 'Check-in saved');
    U.closeSheet(); U.refresh();
  };
  U.SH.ankle = arg => {
    const n = +arg || 28, dr = U.draft['ank' + n] || (S().ankle.tests[n] ? JSON.parse(JSON.stringify(S().ankle.tests[n])) : { items: [false, false, false, false, false] });
    U.draft['ank' + n] = dr;
    const all = dr.items.every(Boolean);
    return { title: `Ankle test, Day ${n}`, body: `<p class="tx2">Pass all five to unlock jumps. Be honest: these protect the ankle you hurt.</p>
      <div class="list" style="margin-top:10px">${D.ANKLE_TEST.map((x, i) => `<div class="li" data-a="ankItem" data-n="${n}" data-i="${i}"><button class="chk ${dr.items[i] ? 'on' : ''}" aria-label="Ankle check ${i + 1} passed" aria-pressed="${!!dr.items[i]}"></button><div class="grow sm tx2">${esc(x)}</div></div>`).join('')}</div>
      <div class="row-flex" style="margin-top:12px"><div class="grow"><div class="xs mu" style="margin-bottom:5px">Knee-to-wall, left, cm</div><input class="inp" type="number" inputmode="decimal" step="0.5" value="${dr.kL || ''}" data-in="ankK" data-n="${n}" data-s="kL" aria-label="Knee-to-wall left cm"></div><div class="grow"><div class="xs mu" style="margin-bottom:5px">Right, cm</div><input class="inp" type="number" inputmode="decimal" step="0.5" value="${dr.kR || ''}" data-in="ankK" data-n="${n}" data-s="kR" aria-label="Knee-to-wall right cm"></div></div>
      <div class="note ${all ? 'g' : ''}" style="margin-top:12px">${all ? '<b>Pass.</b> Jumps unlock from tomorrow. Keep landings soft and stop at the first pinch.' : `<b>Not all five yet.</b> ${esc(D.ANKLE_FAIL)}`}</div>
      <button class="btn pri wide" style="margin-top:12px" data-a="ankSave" data-n="${n}">Save the result</button>` };
  };
  U.A.ankItem = el => { const n = el.dataset.n, d = U.draft['ank' + n]; d.items[+el.dataset.i] = !d.items[+el.dataset.i]; U.renderSheet(true); };
  U.A.ankK = el => { const d = U.draft['ank' + el.dataset.n]; d[el.dataset.s] = parseFloat(el.value) || null; };
  U.A.ankSave = el => {
    const n = +el.dataset.n, d = U.draft['ank' + n]; d.pass = d.items.every(Boolean);
    S().ankle.tests[n] = d;
    delete U.draft['ank' + n]; E.save(); U.sfx.done();
    U.toast(d.pass ? 'Passed: jumps unlock tomorrow' : 'Saved. Retest in 14 days.');
    if (d.pass) U.confetti();
    U.closeSheet(); U.refresh();
  };
  U.SH.swimtest = arg => {
    const n = +arg || 2, s = S().swim[n] || {}, d = U.draft['sw' + n] || { a: s.t400 ? mmss(s.t400) : '', b: s.t200 ? mmss(s.t200) : '' };
    U.draft['sw' + n] = d;
    const a = E.parseTime(d.a), b = E.parseTime(d.b), p = a && b && a > b ? (a - b) / 2 : null;
    return { title: `Swim test, Day ${n}`, body: `<ol class="steps">${D.SWIM.test.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="row-flex" style="margin-top:12px"><div class="grow"><div class="xs mu" style="margin-bottom:5px">400 m time (m:ss)</div><input class="inp" inputmode="numeric" placeholder="7:00" value="${esc(d.a)}" data-live="swT" data-n="${n}" data-s="a" aria-label="400 m time"></div><div class="grow"><div class="xs mu" style="margin-bottom:5px">200 m time (m:ss)</div><input class="inp" inputmode="numeric" placeholder="3:20" value="${esc(d.b)}" data-live="swT" data-n="${n}" data-s="b" aria-label="200 m time"></div></div>
      <div class="row-flex" style="margin-top:14px;gap:20px"><div><div class="xs mu">Test pace per 100 m</div><div class="pace d40" id="swP">${p ? mmss(p) : '–:––'}</div></div><div><div class="xs mu">Easy-swim pace</div><div class="pace d40" id="swE">${p ? mmss(p + 8) : '–:––'}</div></div></div>
      <p class="xs mu" style="margin-top:6px">(400 time − 200 time) ÷ 2. Pace off the deck clock.</p>
      <div class="row-flex" style="margin-top:12px">${D.SWIM_TESTS.map(x => `<button class="chipb ${x === n ? 'on' : ''}" data-a="sheetSwap" data-v="swimtest" data-arg="${x}">Day ${x}</button>`).join('')}</div>
      <button class="btn pri wide" style="margin-top:14px" data-a="swSave" data-n="${n}" id="swB" ${p ? '' : 'disabled'}>Save test pace</button>` };
  };
  U.A.sheetSwap = el => { U.sheets[U.sheets.length - 1] = { name: el.dataset.v, arg: el.dataset.arg }; U.renderSheet(true); };
  U.L.swT = el => {
    const d = U.draft['sw' + el.dataset.n]; d[el.dataset.s] = el.value;
    const a = E.parseTime(d.a), b = E.parseTime(d.b), p = a && b && a > b ? (a - b) / 2 : null;
    U.$('#swP').textContent = p ? mmss(p) : '–:––'; U.$('#swE').textContent = p ? mmss(p + 8) : '–:––';
    const btn = U.$('#swB'); if (p) btn.removeAttribute('disabled'); else btn.setAttribute('disabled', '');
  };
  U.A.swSave = el => {
    const n = +el.dataset.n, d = U.draft['sw' + n], a = E.parseTime(d.a), b = E.parseTime(d.b);
    if (!(a && b && a > b)) return;
    S().swim[n] = { t400: a, t200: b, pace: (a - b) / 2 };
    delete U.draft['sw' + n]; E.save(); U.sfx.done(); U.toast(`Test pace ${mmss((a - b) / 2)} per 100 m`); U.closeSheet(); U.refresh();
  };
  U.SH.timers = () => { const ts = E.timers().slice().sort((a, b) => a.end - b.end); return { title: 'Timers', body: ts.length ? ts.map(t => `<div class="li"><div class="grow"><div class="t">${esc(t.label)}</div><div class="s">${mmss(t.dur)} timer</div></div><span class="num f20" data-cd="${t.end}">${mmss(Math.max(0, (t.end - Date.now()) / 1000))}</span><button class="btn xs" data-a="stopTimer" data-id="${t.id}">${t.end <= Date.now() ? 'Clear' : 'Stop'}</button></div>`).join('') : '<div class="empty">No timers running. Recipe steps and cook mode have timer buttons.</div>' }; };
  U.SH.day1 = () => ({ title: 'Day 1, step by step', body: `<ol class="steps">${D.DAY1.map(r => `<li><b>${esc(r[0])}.</b> ${esc(r[1])}</li>`).join('')}</ol><div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:6px">Finding your weights</h2><p class="tx2">${esc(D.FIND_WEIGHT)}</p><table class="t" style="margin-top:10px"><tbody>${D.START_TABLE.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="mu">${r[2]}</td></tr>`).join('')}</tbody></table></div>` });
})(window);
