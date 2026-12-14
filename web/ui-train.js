/* Plates 84 — Train tab: workout cards, tools, exercise search and guides.
   Also the exercise, power-move, plate-calculator and workout-history sheets. */
(function (G) {
  'use strict';
  const D = G.PLAN, E = G.ENG, U = G.U;
  const S = () => E.S();
  const esc = U.esc, fw = U.fw, mmss = U.mmss;
  const range = e => (e.lo === e.hi ? `${e.lo}` : `${e.lo}–${e.hi}`);
  const unitW = (w, u, per) => `${fw(w)} ${u}${per ? ' each hand' : ''}`;
  U.L = U.L || {};

  /* ================= TRAIN ================= */
  const nextOf = kind => { const t = E.clampN(E.todayN()); for (let n = t; n <= 84; n++) if (E.kind(n) === kind && !E.isTestDay(n)) return n; for (let n = 1; n <= 84; n++) if (E.kind(n) === kind) return n; return 1; };
  const exCol = id => (['legpress', 'inclinedb', 'pulldown', 'legcurl', 'lpcalf', 'ohtri', 'facepull'].includes(id) ? 'a' : 'b');
  const when = n => (n === E.todayN() ? `Today, Day ${n}` : `Day ${n}, ${E.fmtDate(n, true)}`);
  U.V.train = () => {
    const t = E.clampN(E.todayN()), w = E.week(t);
    return `<div class="page train"><div class="top"><h1>Train</h1></div>
      <div class="wcards">${gymCard('A')}${gymCard('B')}${poolCard()}${powerCard(t, w)}</div>
      <div class="sec"><h2>Tools</h2>${tools(t)}</div>
      <div class="sec"><h2>Exercises</h2>${exList(t)}</div>
      <div class="sec"><h2>Guides</h2><div class="dts">${guides(t, w)}</div></div></div>`;
  };

  /* workout cards: Start on the day itself, otherwise open that day */
  function gymCard(k) {
    const n = nextOf(k), wo = E.workout(n), s = E.session(n), isToday = n === E.todayN(), done = E.done(n, 'gym');
    const names = wo.items.map(it => it.exs.map(e => esc(e.ex.short)).join(' + ')).join(' · ');
    return `<div class="card wcard" data-k="${k}"><div class="wc-top"><span class="pl ${s.col} wc-pl"><span class="num">${k}</span></span><div class="grow"><div class="h3">Gym ${k}</div><div class="sm mu">${when(n)}${done ? ' · done' : ''}</div></div>${isToday ? '' : `<button class="btn sm" data-a="openDay" data-n="${n}">Open Day ${n}</button>`}</div>
      <p class="sm tx2 wc-names">${names}</p>
      ${isToday ? `<button class="btn ${done ? '' : 'pri '}wide wc-go" data-a="startSession" data-n="${n}">${done ? `Open Gym ${k}` : `Start Gym ${k}`}</button>` : ''}</div>`;
  }
  function poolCard() {
    const t = E.clampN(E.todayN()), p = E.pace(Math.max(1, t)) || E.pace(84), tests = Object.keys(S().swim).map(Number).sort((a, b) => a - b);
    const row = (n, l) => `<button class="wc-row" data-a="${n === E.todayN() ? 'startSession' : 'openDay'}" data-n="${n}"><span class="grow"><b>${l}</b><span class="sm mu">${when(n)}${E.done(n, 'swim') ? ' · done' : ''}</span></span>${U.I.chev}</button>`;
    return `<div class="card wcard" data-k="pool"><div class="wc-top"><div class="grow"><div class="eyebrow">Pool</div><div class="wc-pace"><span class="d40">${p ? mmss(p) : '–:––'}</span><span class="sm mu">test pace per 100 m</span></div><div class="sm tx2">${p ? `Easy swims at ${mmss(p + 8)}` : 'Set on Day 2, then again on Days 37 and 79'}</div></div><div class="wc-fig">${U.rig('swim', 'swim', '', 0, true)}</div></div>
      <div class="wc-rows">${row(nextOf('SH'), 'Hard swim, effort 8/10')}${row(nextOf('SE'), 'Easy swim, effort 5/10')}</div>
      <button class="btn wide" data-a="sheet" data-v="swimtest" data-arg="${tests.length ? tests[tests.length - 1] : 2}">Swim test</button></div>`;
  }
  function powerCard(t, w) {
    let nx = 0; for (let n = t; n <= 84; n++) if (E.powerList(n).length) { nx = n; break; }
    const pl = nx ? E.powerList(nx) : [], jumps = E.jumpsOK(Math.max(29, t + 1)), sprints = E.sprintsOK(t);
    return `<div class="card wcard" data-k="power"><div class="eyebrow">Power block</div><div class="h3 wc-h">${nx ? `Next: ${when(nx)}` : 'No power blocks left'}</div>
      ${pl.length ? `<div class="chips wc-moves">${pl.map(p => `<button class="chipb" data-a="sheet" data-v="move" data-arg="${p.id}">${esc(D.POWER_MOVES[p.id].name)}</button>`).join('')}</div>` : ''}
      <dl class="kv wc-kv"><dt>Jumps</dt><dd${jumps ? ' class="ok"' : ''}>${jumps ? 'Unlocked' : 'Locked until the ankle test passes'}</dd><dt>Sprints</dt><dd${sprints ? ' class="ok"' : ''}>${sprints ? 'Unlocked' : 'Locked until both week-6 jogs are logged at 1/10 or less'}</dd><dt>This week</dt><dd>${esc(D.WEEKS[w].power)}</dd></dl></div>`;
  }

  /* tools */
  const tools = t => {
    const tests = Object.keys(S().swim).map(Number).sort((a, b) => a - b);
    const row = (v, arg, l, s) => `<div class="li" role="button" tabindex="0" data-a="sheet" data-v="${v}" data-arg="${arg}"><div class="grow"><div class="t">${l}</div><div class="s">${s}</div></div>${U.I.chev}</div>`;
    return `<div class="list">${row('plates', '', 'Plate calculator', 'What to load on each side of the bar')}${row('swimtest', tests.length ? tests[tests.length - 1] : 2, 'Swim test', 'Log or edit your 400 m and 200 m times')}${row('ankle', Math.max(28, t), 'Ankle test', 'Five checks on Day 28 that unlock jumps')}</div>`;
  };

  /* exercises: search filters the rows in place, so the keyboard stays open */
  const exList = t => {
    const q = (U.draft.exq || '').trim().toLowerCase(), dayOf = {};
    let any = false;
    // Each row opens its sheet for the exercise's next gym day, so the sheet shows that day's sets, reps and weight.
    [nextOf('B'), nextOf('A')].sort((x, y) => y - x).forEach(n => { const wo = E.workout(n); if (wo) wo.items.forEach(it => it.exs.forEach(e => { dayOf[e.id] = n; })); });
    const rows = Object.keys(D.EX).map(id => {
      const ex = D.EX[id], h = E.history(id), last = h[h.length - 1], key = `${ex.name} ${ex.short} ${ex.muscles}`.toLowerCase(), hit = !q || key.includes(q);
      if (hit) any = true;
      const top = last ? `Last: ${fw(Math.max.apply(null, last.sets.map(s => s.w)))} ${last.u} × ${last.sets.map(s => s.r).join(', ')}` : 'Not logged yet';
      return `<div class="li exr" role="button" tabindex="0" data-q="${esc(key)}" data-a="sheet" data-v="ex" data-arg="${id}|${dayOf[id] || t}"${hit ? '' : ' hidden'}><div class="fig">${U.rig(ex.rig, exCol(id), '', 0, true)}</div><div class="grow"><div class="t">${esc(ex.name)}</div><div class="s">${esc(ex.muscles)}</div><div class="s">${top}</div></div>${U.I.chev}</div>`;
    }).join('');
    return `<label class="exq"><span class="exq-ic">${U.I.search}</span><input id="exq" class="inp" type="search" placeholder="Search exercises or muscles" autocomplete="off" enterkeyhint="search" value="${esc(U.draft.exq || '')}" data-live="exSearch" aria-label="Search exercises or muscles"></label>
      <div class="list">${rows}</div><div id="exnone" class="empty"${any ? ' hidden' : ''}>No exercise matches that.</div>`;
  };
  U.L.exSearch = el => {
    const q = el.value.trim().toLowerCase();
    let any = false;
    U.draft.exq = el.value;
    U.$$('#main .exr').forEach(r => { const hit = !q || r.dataset.q.includes(q); r.hidden = !hit; if (hit) any = true; });
    const none = U.$('#exnone'); if (none) none.hidden = any;
  };

  /* guides: the plan's reference text, folded */
  const RIR = [['Week 1', '3', [1]], ['Weeks 2–4', '2', [2, 3, 4]], ['Weeks 5 and 7', '2 big, 1 small', [5, 7]], ['Week 6', '4, easy week', [6]], ['Weeks 8–11', '1', [8, 9, 10, 11]], ['Week 12', '3', [12]]];
  const HOLDS = t => [['ankle', 'Ankle hold, 7 days', E.ankleHold(t), S().ankle.holdFrom], ['shoulder', 'Shoulder hold, 7 days', E.shoulderHold(t), S().flags.shoulderFrom], ['easy', '5 easy days (run down)', E.easyActive(t), S().flags.easyFrom]];
  function guides(t, w) {
    const on = HOLDS(t).filter(h => h[2]).map(h => h[1].split(',')[0]);
    return [
      U.det('warm', 'Warm-up, 7 minutes', warmG(), 'Before every gym session'),
      U.det('power', 'Power block', powerG(), 'Throws, jumps and sprints'),
      U.det('rules', 'Weights, rest and busy weeks', rulesG(t, w), 'Day 1 weights, adding weight, rest'),
      U.det('rir', 'Reps left in the tank', rirG(w), `Week ${w}: ${esc(D.WEEKS[w].rir)}`),
      U.det('tests', 'Tests and stop rules', testsG(t), on.length ? `<span class="bad">On now: ${on.join(', ')}</span>` : 'Ankle test, Day 83, the three holds'),
      U.det('weeks', 'How it gets harder', weeksG(w), 'Effort, sets and power, week by week'),
      U.det('daily', 'Every day and rest days', dailyG(), 'Steps, mobility, weigh-in, sleep'),
      U.det('pool', 'Pool: swims and the swim test', poolG(), 'Both swims, the test, pool rules'),
      U.det('day1', 'Day 1, step by step', day1G(), 'Your first gym session'),
    ].join('');
  }
  const warmG = () => `<div class="list">${D.WARMUP.map((x, i) => `<div class="li"><div class="n">${i + 1}</div>${x.rig ? `<div class="fig">${U.rig(x.rig, 'warm', '', 0, true)}</div>` : ''}<div class="grow"><div class="t">${esc(x.name)}</div>${x.how ? `<div class="s">${esc(x.how)}</div>` : ''}</div></div>`).join('')}</div>`;
  const powerG = () => `<p>Up to 8 minutes of throws, jumps or sprints after the warm-up, on the first two gym days of each week. Jumps only after the Day 28 ankle test passes; sprints only after both week-6 jogs felt fine the next morning.</p>
    <div class="list">${Object.keys(D.POWER_MOVES).map(id => `<div class="li" role="button" tabindex="0" data-a="sheet" data-v="move" data-arg="${id}"><div class="fig">${U.rig(D.POWER_MOVES[id].rig, 'power', '', 0, true)}</div><div class="grow"><div class="t">${esc(D.POWER_MOVES[id].name)}</div><div class="s">${esc(D.POWER_MOVES[id].how)}</div></div>${U.I.chev}</div>`).join('')}</div>`;
  const rulesG = (t, w) => `<h3 class="h3">Day 1 starting weights</h3><table class="t"><thead><tr><th>Exercise</th><th>Start at</th><th>In pounds</th></tr></thead><tbody>${D.START_TABLE.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
    <p>${esc(D.FIND_WEIGHT)}</p><p>${esc(D.UNIT_NOTE)}</p>
    <h3 class="h3">Gym A and B</h3><p><b>Gym A:</b> ${esc(D.BIG_RULE.A)} <b>Gym B:</b> ${esc(D.BIG_RULE.B)} Numbers are sets × reps. ${esc(D.EVERY_REP)}</p>
    <h3 class="h3">Adding weight</h3><p>${esc(D.ADD_RULE)}</p><table class="t"><tbody>${D.ADD_EXAMPLE.map(r => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td><td>${r[2]}</td><td class="mu">${r[3]}</td></tr>`).join('')}</tbody></table>
    <p>Steps: ${esc(D.STEPS_TXT)} The app does this for you and shows today’s weight on every exercise.</p>
    <h3 class="h3">Rest, timed</h3><table class="t"><tbody>${D.REST_TABLE.map(r => `<tr><td>${r[0]}</td><td class="r num md">${r[1]}</td></tr>`).join('')}</tbody></table>
    <h3 class="h3">When a week goes sideways</h3>${D.SIDEWAYS.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}
    <div class="row-flex dt-sw"><div class="grow"><div class="b">Busy week mode, week ${w}</div><div class="xs mu">Drops the last set of each small lift this week.</div></div><button class="toggle ${S().busy[w] ? 'on' : ''}" data-a="flag" data-f="busy" data-n="${t}" role="switch" aria-checked="${!!S().busy[w]}" aria-label="Busy week mode"></button></div>
    <p class="dt-p">${esc(D.LOG_RULE)}</p>`;
  const rirG = w => `<p>How many more clean reps you could have done when you stop the set. Face pulls and Pallof presses always stop 2 short.</p><table class="t"><tbody>${RIR.map(r => `<tr class="${r[2].includes(w) ? 'cur' : ''}"><td>${r[0]}${r[2].includes(w) ? ' (this week)' : ''}</td><td class="r num md">${r[1]}</td></tr>`).join('')}</tbody></table>`;
  const testsG = t => `<h3 class="h3">Day 28 ankle test</h3><p>Pass all five to unlock jumps from Day 29.</p><ol class="steps">${D.ANKLE_TEST.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="note">${esc(D.ANKLE_FAIL)}</div>
    <button class="btn wide dt-btn" data-a="sheet" data-v="ankle" data-arg="${Math.max(28, t)}">Open the ankle test</button>
    ${Object.keys(S().ankle.tests).length ? `<p class="sm mu dt-p">Logged: ${Object.keys(S().ankle.tests).map(d => `Day ${d} ${S().ankle.tests[d].pass ? 'passed' : 'not yet'}`).join(', ')}.</p>` : ''}
    <h3 class="h3">Day 83 test day</h3><p>${esc(D.TEST_DAY_NOTE)}</p><ul class="bul">${D.TEST_DAY.map(x => `<li>${esc(x.what)}</li>`).join('')}</ul>
    <h3 class="h3">Stop rules</h3><p>They protect the ankle and shoulders, and override everything else in the plan.</p>
    ${D.STOP.map((r, i) => `<div class="note${i < 3 ? ' r' : ''}"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}
    <div class="list dt-list">${HOLDS(t).map(([f, l, on, from]) => `<div class="li"><div class="grow"><div class="t">${l}</div><div class="s">${on ? `On since Day ${from}` : 'Off'}</div></div><button class="toggle ${on ? 'on' : ''}" data-a="flag" data-f="${f}" data-n="${on ? from : t}" role="switch" aria-checked="${!!on}" aria-label="${l}"></button></div>`).join('')}</div>`;
  const weeksG = cur => `<p>Same exercises for all 12 weeks. What changes is your effort, your sets, and the power block: up to 8 minutes of throws, jumps or sprints after the warm-up on the first two gym days of each week.</p>
    <div class="list">${Array.from({ length: 12 }, (_, i) => i + 1).map(w => `<div class="li${w === cur ? ' cur' : ''}" role="button" tabindex="0" data-a="sheet" data-v="week" data-arg="${w}"><div class="n">${w}</div><div class="grow"><div class="t">Week ${w}, Days ${(w - 1) * 7 + 1}–${w * 7}${w === cur ? ' · now' : ''}</div><div class="s">${esc(D.WEEKS[w].rir)} in the tank. ${esc(D.WEEKS[w].power)}</div></div>${U.I.chev}</div>`).join('')}</div>
    <p class="xs mu dt-p">Reps left = how many more clean reps you could have done when you stop the set. Small lifts are everything after the big lifts.</p>`;
  const dailyG = () => `<h3 class="h3">Every day</h3><ul class="bul">${D.EVERYDAY.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3 class="h3">Rest days</h3><ul class="bul">${D.RESTDAY.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const poolG = () => {
    const swimList = sp => sp.parts.map(x => `<div class="swpart"><span class="m">${x.m}</span><div><div class="b sm">${esc(x.what)}</div><div class="xs mu">${esc(x.note)}</div></div><span class="num pace-n">${x.target ? mmss(x.target) : ''}</span></div>`).join('');
    return `<h3 class="h3">Hard swim, effort 8/10</h3><p>45 min in the water, about 1,600 m. From Day 43 the main set becomes 5 × 200 m (1,700 m total).</p>${swimList(E.swimPlan(nextOf('SH')))}
      <h3 class="h3">Easy swim, effort 5/10</h3><p>45 min in the water, about 1,800 m. Test pace slower than 2:15? Swim 4 × 200 m.</p>${swimList(E.swimPlan(nextOf('SE')))}
      <h3 class="h3">Swim test</h3><p>Day 2, then again on Days 37 and 79. It sets your test pace for both swims.</p><ol class="steps">${D.SWIM.test.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="note">Test pace per 100 m = (400 time − 200 time) ÷ 2. Example: 7:00 and 3:20 gives (420 − 200) ÷ 2 = 110 s, so 1:50 per 100 m. Easy-swim pace is then 1:58.</div>
      <h3 class="h3">Pool rules</h3><ul class="bul">${D.SWIM.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  };
  const day1G = () => `<ol class="steps">${D.DAY1.map(r => `<li><b>${esc(r[0])}.</b> ${esc(r[1])}</li>`).join('')}</ol>`;

  /* ================= SHEETS: exercise, power move, workout history, plate calculator ================= */
  U.SH.move = id => {
    const m = D.POWER_MOVES[id];
    const weeks = Object.keys(D.POWER).filter(w => { const P = D.POWER[w]; return [].concat(P.all || [], P.s1 || [], P.s2 || []).some(p => p.id === id); });
    return { title: esc(m.name), body: `<div class="stage" style="margin:0" data-a="rigToggle">${U.rig(m.rig, 'power')}<span class="tapnote">Tap to pause</span></div><p class="tx2" style="margin-top:12px">${esc(m.how)}</p>${weeks.length ? `<p class="sm mu" style="margin-top:10px">In the plan: week${weeks.length > 1 ? 's' : ''} ${weeks.join(', ')}.</p>` : ''}${ytBtn(m.name)}` };
  };
  const ytBtn = q => `<div style="margin-top:14px"><button class="vid" data-a="ext" data-url="https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' proper form')}">${U.I.yt}Watch form videos on YouTube</button></div>`;
  U.A.rigToggle = el => { const r = el.querySelector('[data-rig]'); const p = G.Rig.toggle(r); const tn = el.querySelector('.tapnote'); if (tn) tn.textContent = p ? 'Tap to pause' : 'Paused, tap to play'; };
  /* exercise sheet */
  U.SH.ex = arg => {
    const [id, nn] = String(arg).split('|'), n = +nn || E.clampN(E.todayN()), ex = D.EX[id], k = E.kind(n);
    const wo = E.isGym(n) ? E.workout(n) : null;
    let e = null; if (wo) wo.items.forEach(it => it.exs.forEach(x => { if (x.id === id) e = x; }));
    const h = E.history(id);
    const col = ['legpress', 'inclinedb', 'pulldown', 'legcurl', 'lpcalf', 'ohtri', 'facepull'].includes(id) ? 'a' : 'b';
    const uu = S().unit, M = U.draft.exM || 'e1', MET = { e1: 'Est. max', top: 'Heaviest', bestSet: 'Best set', vol: 'Volume', reps: 'Reps' };
    const cv = (m, v) => (m === 'reps' ? v : E.fromKg(v, uu));
    const cu = m => (m === 'reps' ? 'reps' : uu);
    const chart = h.length >= 2 ? U.lineChart(E.metricSeries(id, M).map(p => [p[0], cv(M, p[1])]), { h: 140, dots: true, dec: M === 'vol' || M === 'bestSet' || M === 'reps' ? 0 : 1 }) : '';
    const recs = E.records(id), recRow = (m, l) => recs[m] ? `<div class="stat"><div class="num" style="font-size:22px">${M === 'reps' && m === 'reps' ? recs[m].v : U.fmtK(cv(m, recs[m].v))}<span class="mu" style="font-size:13px"> ${cu(m)}</span></div><div class="lb">${l}, Day ${recs[m].d}</div></div>` : '';
    const metricBar = h.length >= 2 ? `<div class="chips" style="margin-bottom:8px">${Object.keys(MET).map(m => `<button class="chipb sm ${M === m ? 'on' : ''}" data-a="exMetric" data-v="${m}" aria-pressed="${M === m}">${MET[m]}</button>`).join('')}</div>` : '';
    const recHTML = Object.keys(recs).length ? `<div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Personal records</h2><div class="stats" style="margin-top:0">${recRow('e1', 'Est. max')}${recRow('top', 'Heaviest weight')}${recRow('bestSet', 'Best set volume')}${recRow('vol', 'Best session volume')}</div></div>` : '';
    const tab = U.draft.exTab === 'hist' ? 'hist' : 'how';
    const tabs = `<div class="seg" style="margin:12px 0 4px"><button class="${tab === 'how' ? 'on' : ''}" data-a="exTab" data-v="how">How to</button><button class="${tab === 'hist' ? 'on' : ''}" data-a="exTab" data-v="hist">History${h.length ? ` (${h.length})` : ''}</button></div>`;
    const target = e ? `<div class="target"><span>Day ${n}: <b>${e.sets} × ${range(e)}</b>${ex.each ? ' each side' : ''}</span><span><b>${e.rir}</b> in the tank</span><span>rest <b>${mmss(e.rest)}</b></span></div>
        <div class="sug ${e.sug.up ? 'up' : ''}"><div><div class="xs mu">Next time</div><div class="w">${unitW(e.sug.w, e.sug.u, ex.perHand)}</div></div><div class="grow sm tx2">${esc(e.sug.why)}</div></div>` : '';
    const myNote = E.note(id);
    const how = `${target}${myNote ? `<div class="pin" role="note">${U.I.pin}<span class="grow">${esc(myNote)}</span></div>` : ''}
      <div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:8px">Muscles worked</h2>${U.musclesHTML(ex, col)}</div>
      ${U.stepsHTML(ex)}
      <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Key cue</h2><p class="tx2">${esc(ex.cue)}</p>${ex.note ? `<p class="sm mu" style="margin-top:6px">${esc(ex.note)}</p>` : ''}</div>
      <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">If it’s taken</h2><p class="tx2">${esc(ex.alt)}</p></div>
      <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Starting weight</h2><p class="tx2">${esc(ex.startTxt)}</p>${ex.log ? `<p class="sm mu" style="margin-top:4px">${esc(ex.log)}</p>` : ''}</div>
      ${ytBtn(ex.name)}`;
    const hist = `${recHTML}<div class="sec"><h2 class="h3" style="margin-bottom:8px">Your history</h2>${metricBar}${chart}${h.length ? `<table class="t" style="margin-top:8px"><tbody>${h.slice().reverse().slice(0, 10).map(x => `<tr><td>Day ${x.d}</td><td>${x.sets.map(s => `${fw(s.w)}×${s.r}`).join(', ')} ${x.u}</td><td class="r mu">${U.f1(E.fromKg(E.sessionE1(x), uu))} ${uu} est. max</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Nothing logged yet. Your sets show up here after the first session.</div>'}</div>`;
    return { title: esc(ex.name), body: `
      <div class="stage" style="margin:0" data-a="rigToggle">${U.rig(ex.rig, col)}<span class="tapnote">Tap to pause</span></div>
      <div class="mu sm" style="margin-top:10px">${esc(ex.muscles)}</div>
      ${tabs}${tab === 'how' ? how : hist}` };
  };
  U.A.exTab = el => { U.draft.exTab = el.dataset.v; U.renderSheet(true); };
  /* Hevy-style how-to parts, shared with the workout screen */
  U.musclesHTML = (ex, col) => {
    const nm = k => Body.NAME[k];
    return `<div class="mchips" style="--hl:${G.Rig.COL[col] || col}"><span class="sm"><i class="mlg"></i>Primary: <b>${ex.prim.map(nm).join(', ')}</b></span>${ex.sec.length ? `<span class="sm"><i class="mlg s"></i>Secondary: ${ex.sec.map(nm).join(', ')}</span>` : ''}</div>
      <div>${Body.map(ex.prim, ex.sec, G.Rig.COL[col] || col)}</div>`;
  };
  U.stepsHTML = (ex, compact) => `<div class="sec" style="margin-top:${compact ? 10 : 16}px">${compact ? '' : '<h2 class="h3" style="margin-bottom:8px">Step by step</h2>'}<ol class="steps" style="--c:var(--tx)">${ex.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
      <div class="sec" style="margin-top:12px"><h2 class="h3" style="margin-bottom:6px">Common mistakes</h2><ul class="mist">${ex.mist.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
  U.A.exMetric = el => { U.draft.exM = el.dataset.v; U.renderSheet(true); };
  /* workout history */
  const wUnit = () => S().unit;
  const wVol = kg => `${U.fmtK(E.fromKg(kg, wUnit()))} ${wUnit()}`;
  U.workoutRow = w => `<div class="li" data-a="sheet" data-v="workout" data-arg="${w.n}"><div class="pl ${E.session(w.n).col}" style="width:44px;height:44px;flex:none"><span class="num" style="font-size:18px">${w.k || ''}</span></div><div class="grow"><div class="t">${esc(E.session(w.n).name)}, Day ${w.n} <span class="mu sm">${E.fmtDate(w.n, true)}</span></div><div class="s">${w.mins ? `${w.mins} min · ` : ''}${w.sets} set${w.sets === 1 ? '' : 's'} · ${wVol(w.vol)}${w.prs ? ` · <b style="color:var(--ok)">${w.prs} PR${w.prs > 1 ? 's' : ''}</b>` : ''}</div></div>${U.I.chev}</div>`;
  U.SH.workouts = () => { const log = E.workoutLog(); return { title: 'All workouts', body: log.length ? `<div class="list">${log.map(U.workoutRow).join('')}</div>` : '<div class="empty">No workouts logged yet.</div>' }; };
  U.SH.workout = arg => {
    const n = +arg, w = E.workoutLog().find(x => x.n === n);
    if (!w) return { title: `Day ${n}`, body: '<div class="empty">Nothing logged on this day.</div>' };
    const order = E.isGym(n) ? [].concat.apply([], E.workout(n).items.map(it => it.exs.map(e => e.id))) : [];
    const exs = w.exs.slice().sort((a, b) => (order.indexOf(a.id) + 99) % 99 - (order.indexOf(b.id) + 99) % 99);
    const prIds = E.prs().filter(p => p.d === n).map(p => p.id);
    return { title: `${esc(E.session(n).name)}, Day ${n}`, body: `<p class="mu sm">${E.fmtDate(n, true)}${w.done ? '' : ' · not finished'}</p>
      <div class="stats"><div class="stat"><div class="num">${w.mins || '–'}</div><div class="lb">minutes</div></div><div class="stat"><div class="num">${w.sets}</div><div class="lb">sets</div></div><div class="stat"><div class="num">${U.fmtK(E.fromKg(w.vol, wUnit()))}</div><div class="lb">${wUnit()} volume</div></div><div class="stat"><div class="num">${w.prs}</div><div class="lb">PRs</div></div></div>
      ${(() => { const m = E.workoutMuscles(n); return m.prim.length ? `<div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:8px">Muscles trained</h2>${U.musclesHTML(m, w.k === 'A' ? 'a' : 'b')}</div>` : ''; })()}
      ${exs.map(x => { const ex = D.EX[x.id]; return `<div class="sec" style="margin-top:14px"><div class="row-flex" data-a="sheet" data-v="ex" data-arg="${x.id}|${n}"><h2 class="h3 grow">${esc(ex.name)}</h2>${prIds.includes(x.id) ? '<span class="tag" style="background:var(--ok);color:#06130B">PR</span>' : ''}${U.I.chev}</div>
        <table class="t" style="margin-top:6px"><tbody>${x.h.sets.map((st, i) => `<tr><td class="mu" style="width:44px">${i + 1}</td><td>${fw(st.w)} ${x.h.u}${ex.perHand ? ' each' : ''} × ${st.r}</td><td class="r mu">${st.rir !== undefined ? `${st.rir} left` : ''}${st.ank ? `, ankle ${st.ank}` : ''}</td></tr>`).join('')}</tbody></table></div>`; }).join('')}` };
  };

  /* plate calculator */
  const PCOL = ['#E5484D', '#3E7BFA', '#F5C518', '#33C47A', '#E8ECF2', '#5E6A7E', '#B9C2CF'];
  U.plateSVG = (plates, u) => {
    const avail = E.PLATES[u] || E.PLATES.kg, big = avail[0];
    let R = '', Lf = '', off = 0;
    plates.forEach(w => {
      const k = avail.indexOf(w), h = Math.max(30, 92 * Math.sqrt(w / big)), wd = Math.max(6, 13 * Math.sqrt(w / big) + 2), y = (100 - h) / 2, c = PCOL[k] || PCOL[6];
      R += `<rect x="${(258 + off).toFixed(1)}" y="${y.toFixed(1)}" width="${wd.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${c}"/>`;
      Lf += `<rect x="${(62 - off - wd).toFixed(1)}" y="${y.toFixed(1)}" width="${wd.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${c}"/>`;
      off += wd + 2;
    });
    return `<svg viewBox="0 0 320 100" role="img" aria-label="Plates: ${plates.join(', ')} ${u} each side"><rect x="4" y="45" width="312" height="10" rx="4" fill="#8A95A8"/><rect x="74" y="47" width="172" height="6" rx="3" fill="#5E6A7E"/><rect x="64" y="37" width="9" height="26" rx="2" fill="#B9C2CF"/><rect x="247" y="37" width="9" height="26" rx="2" fill="#B9C2CF"/>${Lf}${R}</svg>`;
  };
  const BARS = { kg: [[0, 'None (leg press)'], [20, 'Barbell 20'], [15, 'Bar 15'], [10, 'EZ bar 10']], lb: [[0, 'None (leg press)'], [45, 'Barbell 45'], [35, 'Bar 35'], [25, 'EZ bar 25']] };
  const pcOut = () => {
    const pc = U.draft.pc, r = E.plateLoad(pc.w || 0, pc.u, pc.bar), avail = E.PLATES[pc.u];
    if (!(pc.w > 0)) return '<div class="empty">Type a total weight.</div>';
    if (r.low) return `<div class="note">That’s less than the bar (${pc.bar} ${pc.u}).</div>`;
    const counts = avail.map(p => [p, r.plates.filter(x => x === p).length]).filter(x => x[1]);
    return `<div class="pc-bar" style="margin-top:6px">${U.plateSVG(r.plates, pc.u)}</div>
      <div class="h3" style="margin-top:10px;text-align:center">${r.plates.length ? r.plates.map(fw).join(' + ') : 'No plates'} <span class="mu sm">${pc.u} each side</span></div>
      <div class="list" style="margin-top:10px">${counts.map(([p, c]) => `<div class="li"><span class="pcdot" style="background:${PCOL[avail.indexOf(p)]}"></span><div class="grow"><div class="t">${fw(p)} ${pc.u}</div></div><div class="num" style="font-size:20px">${c} <span class="mu sm">a side</span></div></div>`).join('')}</div>
      ${r.left ? `<div class="note" style="margin-top:10px">${fw(r.left)} ${pc.u} can’t be made with standard plates. Closest: ${fw(pc.w - r.left)} ${pc.u}.</div>` : ''}
      <p class="xs mu" style="margin-top:10px">Total ${fw(pc.w)} ${pc.u} = ${pc.bar ? `bar ${pc.bar} + ` : ''}${fw(r.side)} each side.</p>`;
  };
  U.SH.plates = arg => {
    const [w, u, bar] = String(arg || '').split('|');
    if (!U.draft.pc || arg !== U.draft.pcArg) U.draft.pc = { w: +w || 0, u: u || S().unit, bar: bar !== undefined && bar !== '' ? +bar : 0 };
    U.draft.pcArg = arg;
    const pc = U.draft.pc;
    return { title: 'Plate calculator', body: `
      <div class="row-flex" style="gap:10px;align-items:flex-end"><div class="grow"><div class="xs mu" style="margin-bottom:4px">Total weight</div><input class="inp" style="width:100%;font-size:22px" type="number" inputmode="decimal" min="0" step="0.5" value="${pc.w || ''}" data-live="pcW" aria-label="Total weight"></div>
        <div class="chips">${['kg', 'lb'].map(x => `<button class="chipb ${pc.u === x ? 'on' : ''}" data-a="pcU" data-v="${x}" aria-pressed="${pc.u === x}">${x}</button>`).join('')}</div></div>
      <div class="xs mu" style="margin:12px 0 4px">Bar</div><div class="chips">${BARS[pc.u].map(([b, l]) => `<button class="chipb sm ${pc.bar === b ? 'on' : ''}" data-a="pcBar" data-v="${b}" aria-pressed="${pc.bar === b}">${l}</button>`).join('')}</div>
      <div id="pcOut" style="margin-top:12px">${pcOut()}</div>
      <p class="xs mu" style="margin-top:12px">Your leg press is logged as plates only, so pick “None”. The sled’s own weight isn’t counted.</p>` };
  };
  U.L.pcW = el => { U.draft.pc.w = Math.max(0, parseFloat(el.value) || 0); const o = document.getElementById('pcOut'); if (o) o.innerHTML = pcOut(); };
  U.A.pcU = el => { const pc = U.draft.pc, nu = el.dataset.v; if (nu === pc.u) return; pc.w = E.convertWeight(pc.w, pc.u, nu); const bi = BARS[pc.u].findIndex(b => b[0] === pc.bar); pc.u = nu; pc.bar = BARS[nu][Math.max(0, bi)][0]; U.renderSheet(true); };
  U.A.pcBar = el => { U.draft.pc.bar = +el.dataset.v; U.renderSheet(true); };
})(window);
