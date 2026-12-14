/* Plates 84 — main screens and sheets. */
(function (G) {
  'use strict';
  const D = G.PLAN, E = G.ENG, U = G.U;
  const S = () => E.S();
  const esc = U.esc, fw = U.fw, mmss = U.mmss;
  const KCOL = k => D.KINDS[k].col;
  const rcol = k => (k === 'A' ? 'a' : k === 'B' ? 'b' : k === 'SH' || k === 'SE' ? 'swim' : 'mob');
  const range = e => (e.lo === e.hi ? `${e.lo}` : `${e.lo}–${e.hi}`);
  const unitW = (w, u, per) => `${fw(w)} ${u}${per ? ' each hand' : ''}`;

  U.heroPlate = (num, col, pct, lab) => {
    const C = U.ACC[col], dark = col === 'yellow' || col === 'white', r = 80, circ = 2 * Math.PI * r;
    const tc = dark ? '#0B111B' : '#fff';
    return `<div class="hero-plate"><svg viewBox="0 0 172 172" aria-hidden="true">
      <circle cx="86" cy="86" r="${r}" class="hp-ring"/>
      <circle cx="86" cy="86" r="${r}" class="hp-prog" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - pct)).toFixed(1)}" transform="rotate(-90 86 86)"/>
      <circle cx="86" cy="86" r="71" fill="${C}"/>
      <circle cx="86" cy="86" r="54" fill="rgba(0,0,0,.09)" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/>
      <text x="86" y="52" class="hp-lab" fill="${tc}" opacity=".78">${lab}</text>
      <text x="86" y="94" class="hp-num" fill="${tc}">${num}</text></svg></div>`;
  };
  const chkBtn = (n, k, on, c) => `<button class="chk ${on ? 'on' : ''}" style="--c:${c || 'var(--ok)'}" data-a="chk" data-k="${k}" data-n="${n}" aria-label="Mark done" aria-pressed="${on}"></button>`;
  const tlRow = o => `<div class="tl-row ${o.on ? 'done' : ''}${o.stack ? ' stack' : ''}"><div class="tl-time">${o.time}</div><div ${o.a ? `data-a="${o.a}" ${o.attrs || ''}` : ''}><div class="tl-t">${o.t}</div>${o.s ? `<div class="tl-s">${o.s}</div>` : ''}${o.extra || ''}</div>${o.stack ? '' : (o.right !== undefined ? o.right : '<span></span>')}</div>`;
  const banner = (cls, ic, html) => `<div class="banner ${cls}"><span class="ic">${ic}</span><div class="grow">${html}</div></div>`;

  /* ================= TODAY ================= */
  U.V.today = () => {
    const t = E.todayN();
    if (U.dayN === null && t < 1) return prestart(t);
    if (U.dayN === null && t > 84) return finished();
    const n = E.clampN(U.dayN !== null ? U.dayN : t);
    return dayView(n, t);
  };

  function dayView(n, t) {
    const s = E.session(n), w = E.week(n), ph = E.phase(w), sc = E.score(n), col = s.col;
    const isToday = n === t;
    const tags = s.tags.map(x => `<span class="tag ${/Check|Ankle|Finish/.test(x) ? 'y' : /Day|Christmas|Boxing|Year/.test(x) ? 'r' : ''}">${esc(x)}</span>`).join('');
    const items = E.items(n);
    const bar = items.map(i => `<i class="${E.done(n, i.key) ? 'on' : ''}"></i>`).join('');
    return `<div class="page" style="${U.accStyle(col)}">
      <div class="daynav">
        <button data-a="dayGo" data-v="${n - 1}" ${n <= 1 ? 'disabled style="opacity:.3"' : ''}>${U.I.left.replace('<svg', '<svg width="16" height="16" style="stroke:currentColor;fill:none;stroke-width:2"')}Day ${Math.max(1, n - 1)}</button>
        ${isToday ? '<span class="today-pill sm b">Today</span>' : `<button class="today-pill" data-a="dayGo" data-v="today">${t < 1 ? 'Back to start' : t > 84 ? 'Back to summary' : 'Back to today'}</button>`}
        <button data-a="dayGo" data-v="${n + 1}" ${n >= 84 ? 'disabled style="opacity:.3"' : ''}>Day ${Math.min(84, n + 1)}${U.I.right.replace('<svg', '<svg width="16" height="16" style="stroke:currentColor;fill:none;stroke-width:2"')}</button>
      </div>
      <div class="hero">
        ${U.heroPlate(n, col, sc.pct, 'Day')}
        <div class="grow">
          <div class="when">${E.fmtDate(n, true)}<br>Week ${w} of 12, ${ph.name}</div>
          <h1 style="margin-top:6px">${esc(s.name)}</h1>
          <div class="mu sm" style="margin-top:3px">${esc(s.long)}</div>
          ${tags ? `<div class="tags">${tags}</div>` : ''}
        </div>
      </div>
      <div class="load"><div class="bar">${bar}</div><span class="xp">${sc.done}/${sc.total}</span></div>
      <button class="link" data-a="openPlan">All 84 days</button>
      ${banners(n, t)}
      ${sessionCard(n)}
      <div class="sec"><h2>Your day</h2><div class="tl">${timeline(n)}</div></div>
      <p class="mu xs" style="margin-top:18px">Every check loads kilograms onto your bar on the Me tab. A day counts as locked in at 80%.</p>
    </div>`;
  }

  function banners(n, t) {
    const out = [], s = E.session(n), w = E.week(n), L = S().log;
    if (n > t && t >= 1) out.push(banner('', '›', `A preview of Day ${n}. You can still log ahead if you need to.`));
    const hol = E.holiday(n);
    if (hol && (E.isGym(n) || s.k === 'SH' || s.k === 'SE')) out.push(banner('r', '!', `<b>${hol}.</b> If the gym or pool is closed, move this session ${n < 84 ? 'one day later' : 'to an open day'} and keep the A/B order.${n < 84 ? `<div style="margin-top:8px"><button class="btn xs" data-a="moveDay" data-n="${n}">${U.I.swap}Move to Day ${n + 1}</button></div>` : ''}`));
    if (n === t && E.backupDue(n, new Date())) out.push(banner('y', '↓', `<b>${S().lastBackup ? 'Time for a backup.' : 'No backup yet.'}</b> Your data lives only on this phone. <button class="linkbtn" data-a="export">Back up now</button>`));
    if (n === 1) out.push(banner('y', '1', `<b>Day 1 runs about 70 minutes</b> while you find your weights. <button class="linkbtn" data-a="sheet" data-v="day1">Day 1, step by step</button>`));
    if (n === 8) out.push(banner('', '+', 'Chia in the shake goes from 6 g to 12 g from today, about 2,630 kcal a day.'));
    if (w === 6 && E.isGym(n)) out.push(banner('g', '6', '<b>Easy week.</b> Same weights, 2 sets of exercises 1–4, 1 set of the rest, stop 4 reps short.'));
    if (E.isGym(n) && E.week(n) >= 5 && E.leaveTime(n) === '10:45') out.push(banner('', '›', 'Power block today: leave at <b>10:45</b>, 15 minutes earlier.'));
    if (E.ankleHold(n)) out.push(banner('r', '!', `<b>Ankle hold, day ${n - S().ankle.holdFrom + 1} of 7.</b> No jumps or split squats. Leg press with feet higher, leg curl and calf holds. Then pass the ankle test again. <button class="linkbtn" data-a="sheet" data-v="ankle" data-arg="${n}">Ankle test</button>`));
    if (E.shoulderHold(n)) out.push(banner('r', '!', '<b>Shoulder hold.</b> No freestyle or incline pressing for 7 days. Keep rows, face pulls, backstroke and kick.'));
    if (E.easyActive(n)) out.push(banner('y', '½', '<b>Easy days.</b> Half the sets, same weights, for 5 days.'));
    if (S().busy[w]) out.push(banner('y', 'B', '<b>Busy week mode.</b> A and B only, 45 min each (last set of each small lift dropped), plus one 40-min easy swim.'));
    if (n > 1 && E.jogDay(n - 1)) {
      const jd = n - 1, v = S().ankle.jog[jd];
      out.push(banner('y', 'J', `<b>Yesterday’s easy jog:</b> ankle pain this morning, 0 to 10? Sprints in weeks 8–10 need both jogs at 1 or less.<div class="chips" style="margin-top:8px">${[0, 1, 2, 3, 4, 5].map(x => `<button class="chipb ${v === x ? 'on y' : ''}" data-a="jog" data-d="${jd}" data-v="${x}">${x === 5 ? '5+' : x}</button>`).join('')}</div>`));
    }
    if (n === t && n > 1 && E.isGym(n - 1) && !E.done(n - 1, 'gym') && !E.isGym(n) && !E.isTestDay(n - 1)) out.push(banner('y', '?', `Yesterday’s ${E.session(n - 1).name} isn’t logged. Missed it? Do it today and keep the A/B order.<div style="margin-top:8px"><button class="btn xs" data-a="swapDays" data-a1="${n - 1}" data-a2="${n}">${U.I.swap}Move it to today</button></div>`));
    if (E.isGym(n) && E.runDown(n)) out.push(banner('y', '↓', `<b>Three lifts going backwards two sessions in a row.</b> If your watch’s 7-day HRV is low or unbalanced, take 5 easy days: half the sets, same weights. <div style="margin-top:8px"><button class="btn xs" data-a="flag" data-f="easy" data-n="${n}">Start 5 easy days</button></div>`));
    if (E.isCheckin(n) && !S().checkins[n]) out.push(banner('y', '✓', `<b>${n === 84 ? 'Finish check-in' : 'Check-in'} today.</b> Uses your 7-day weight average and waist. <button class="linkbtn" data-a="sheet" data-v="checkin" data-arg="${n}">Open check-in</button>`));
    if (E.isAnkleTestDay(n) && !S().ankle.tests[n]) out.push(banner('y', 'A', `<b>Ankle test today.</b> Pass all five to unlock jumps. <button class="linkbtn" data-a="sheet" data-v="ankle" data-arg="${n}">Open ankle test</button>`));
    return out.join('');
  }

  const fmtSlotEx = e => {
    if (e.mode === 'skip') return `<span class="mu" style="text-decoration:line-through">${esc(e.ex.short)}</span> <span class="mu">(shoulder hold)</span>`;
    if (e.mode === 'hold') return `${esc(e.ex.short)} <span class="mu">3 × 30 s hold</span>`;
    return `${esc(e.ex.short)} <span class="mu">${e.sets} × ${range(e)}</span>`;
  };
  const fmtSlotLine = it => {
    const same = it.exs.length > 1 && it.exs.every(e => e.mode === 'lift' && e.sets === it.exs[0].sets && e.lo === it.exs[0].lo && e.hi === it.exs[0].hi);
    if (same) return `${it.exs.map(e => esc(e.ex.short)).join(' + ')} <span class="mu">${it.exs[0].sets} × ${range(it.exs[0])}</span>`;
    return it.exs.map(fmtSlotEx).join(' + ');
  };

  function sessionCard(n) {
    const s = E.session(n), k = s.k, w = E.week(n), L = S().log[n] || {};
    if (s.test) {
      const done = L.gym && L.gym.done;
      return `<div class="go"><div class="go-top"><div class="go-fig">${U.rig('vjump', 'power', '', 30)}</div><div class="grow"><h3>Test day</h3><div class="meta">Rested, 48 hours after heavy leg work</div></div></div>
        <div class="go-body"><ul>${D.TEST_DAY.map((x, i) => `<li><b>${i + 1}</b><span>${esc(x.what)}</span></li>`).join('')}</ul>
        <div style="margin-top:14px"><button class="btn pri wide" data-a="startSession" data-n="${n}">${done ? 'Review test day' : 'Open test day'}</button></div></div></div>`;
    }
    if (k === 'A' || k === 'B') {
      const wo = E.workout(n), first = wo.power.length ? D.POWER_MOVES[wo.power[0].id].rig : wo.items[0].exs[0].ex.rig;
      const done = L.gym && L.gym.done;
      const logged = wo.items.reduce((a, it) => a + it.exs.filter(e => (S().hist[e.id] || []).some(h => h.d === n)).length, 0);
      const mins = n === 1 ? 'About 70 min' : wo.deload ? 'About 45 min' : (wo.power.length && w >= 5) || w >= 8 ? '65–70 min' : '55–60 min';
      const list = wo.items.map(it => `<li><b>${it.n}</b><span>${fmtSlotLine(it)}</span></li>`).join('');
      const pw = wo.power.length ? `<li><b>P</b><span>${wo.power.map(p => `${esc(D.POWER_MOVES[p.id].name)} ${p.sets}`).join(', ')}${wo.power[0].locked ? ' <span class="mu">(jumps locked)</span>' : ''}</span></li>` : '';
      const label = done ? 'Review session' : logged ? `Continue ${s.name}` : `Start ${s.name}`;
      return `<div class="go"><div class="go-top"><div class="go-fig">${U.rig(first, wo.power.length ? 'power' : rcol(k), '', 30)}</div><div class="grow"><h3>${s.name}, ${wo.items.length} exercises</h3><div class="meta">${mins}. Leave at ${E.leaveTime(n)}.</div><div class="meta">Reps left in the tank: ${D.WEEKS[w].rir}</div>${done ? '<div class="meta" style="color:var(--ok)">Done</div>' : ''}</div></div>
        <div class="go-body"><ul><li><b>W</b><span>Warm-up, 7 min</span></li>${pw}${list}${wo.jog ? '<li><b>J</b><span>Then a 15-min easy treadmill jog</span></li>' : ''}</ul>
        <div style="margin-top:14px"><button class="btn pri wide" data-a="startSession" data-n="${n}">${U.I.play}${label}</button></div></div></div>`;
    }
    if (k === 'SH' || k === 'SE') {
      const sp = E.swimPlan(n), done = L.swim && L.swim.done;
      const list = s.swimTest ? D.SWIM.test.map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span></li>`).join('') :
        sp.parts.map(p => `<li><b>${p.m}</b><span>${esc(p.what)}${p.target ? ` <span style="color:var(--acc)">${mmss(p.target)}/100 m</span>` : ''} <span class="mu">${esc(p.note)}</span></span></li>`).join('');
      return `<div class="go"><div class="go-top"><div class="go-fig">${U.rig('swim', 'swim', '', 30)}</div><div class="grow"><h3>${s.swimTest ? 'Swim test' : sp.name}</h3><div class="meta">${sp.time}, ${s.swimTest ? 'sets your test pace' : sp.dist}. Effort ${sp.effort}/10.</div><div class="meta">${sp.pace ? `Test pace ${mmss(sp.pace)} per 100 m` : 'No test pace yet: Day 2 sets it'}</div>${done ? '<div class="meta" style="color:var(--ok)">Done</div>' : ''}</div></div>
        <div class="go-body"><ul>${list}</ul><div style="margin-top:14px"><button class="btn pri wide" data-a="startSession" data-n="${n}">${U.I.play}${done ? 'Review swim' : s.swimTest ? 'Open swim test' : 'Open swim'}</button></div></div></div>`;
    }
    const b = s.batch, done = L.cook && L.cook.done, i = b.idx;
    return `<div class="go"><div class="go-top" style="padding-bottom:0"><div class="grow"><h3>Cook ${b.label.toLowerCase()}: ${b.days} days of lunches and dinners</h3><div class="meta">About ${b.days === 4 ? 75 : b.days === 3 ? 65 : 60} minutes, start at 11:00 so lunch comes out of the fresh batch.</div>${done ? '<div class="meta" style="color:var(--ok)">Done</div>' : ''}</div></div>
      <div class="go-body"><ul><li><b>R</b><span>Rice ${E.rice(i)} g dry, water ${E.riceWater(i)} mL</span></li><li><b>2</b><span>Soya ${D.BATCH[1].rows[0][1][i]} g, veg ${D.BATCH[1].rows[4][1][i]} g</span></li><li><b>4</b><span>Tofu ${D.BATCH[2].rows[0][1][i]} g, paneer ${D.BATCH[2].rows[1][1][i]} g, lentils ${D.BATCH[2].rows[4][1][i]} g</span></li><li><b>1</b><span>${b.days} shake packs</span></li></ul>
      <div style="margin-top:14px"><button class="btn pri wide" data-a="startSession" data-n="${n}">${U.I.play}${done ? 'Review cook day' : 'Start cook mode'}</button></div></div></div>`;
  }

  function timeline(n) {
    const s = E.session(n), k = s.k, L = S().log[n] || {}, rows = [];
    const avg = E.avg7(n);
    const am = L.ankleAM;
    rows.push(tlRow({ time: '04:00', t: 'Weigh-in', on: E.done(n, 'weigh'),
      s: avg !== null ? `7-day average ${U.f1(avg)} kg` : 'After the bathroom, before food',
      right: `<input class="inp n" style="width:92px" type="number" inputmode="decimal" step="0.1" min="40" max="200" placeholder="kg" value="${typeof L.w === 'number' ? L.w : ''}" data-in="weigh" data-n="${n}" aria-label="Weight in kg">` }));
    rows.push(tlRow({ time: '', stack: true, t: 'Ankle this morning', s: '0 to 10. At 3 or more the stop rule kicks in.',
      extra: `<div class="chips" style="margin-top:8px">${[0, 1, 2, 3].map(x => `<button class="chipb ${am === x ? (x >= 3 ? 'on r' : 'on') : ''}" data-a="ankleAM" data-n="${n}" data-v="${x}" aria-pressed="${am === x}">${x === 3 ? '3+' : x}</button>`).join('')}</div>` }));
    const meal = (i, time, extraS) => { const m = D.MEALS[i - 1], mm = E.mealMacros(i, n);
      rows.push(tlRow({ time, t: `Meal ${i}: ${m.name}`, s: `${mm.kcal} kcal, ${mm.p} g protein. ${m.src}.${extraS || ''}`, on: E.done(n, 'm' + i), a: 'sheet', attrs: `data-v="meal" data-arg="${i}|${n}"`, right: chkBtn(n, 'm' + i, E.done(n, 'm' + i), U.MC['m' + i]) })); };
    meal(1, '07:15', n >= 8 ? '' : ' Chia 6 g this week.');
    if (E.isWaistDay(n)) rows.push(tlRow({ time: '08:00', t: 'Waist at the navel', s: 'Before food, average of 3 readings', on: E.done(n, 'waist'),
      right: `<input class="inp n" style="width:92px" type="number" inputmode="decimal" step="0.1" placeholder="cm" value="${typeof L.waist === 'number' ? L.waist : ''}" data-in="waist" data-n="${n}" aria-label="Waist in cm">` }));
    if (k === 'R') {
      rows.push(tlRow({ time: '11:00', t: `Batch cook, ${s.batch.days} days`, s: 'About 75 minutes, then everything into the fridge within the hour', on: E.done(n, 'cook'), a: 'startSession', attrs: `data-n="${n}"`, right: chkBtn(n, 'cook', E.done(n, 'cook'), 'var(--white)') }));
    } else {
      const lv = E.leaveTime(n);
      rows.push(tlRow({ time: lv, t: `${s.name}`, s: `Leave at ${lv}, home by 12:45`, on: E.done(n, k === 'SH' || k === 'SE' ? 'swim' : 'gym'), a: 'startSession', attrs: `data-n="${n}"`, right: chkBtn(n, k === 'SH' || k === 'SE' ? 'swim' : 'gym', E.done(n, k === 'SH' || k === 'SE' ? 'swim' : 'gym'), U.ACC[s.col]) }));
    }
    if (k === 'SH') rows.push(tlRow({ time: '12:45', t: 'Weekly shop', s: 'One fresh shop a week, after the hard swim. Pantry only when it runs low.', right: `<button class="btn xs" data-a="goFood" data-v="shop">List</button>` }));
    meal(2, '13:00', ' Microwave 3–4 min, lemon on top.');
    if (k === 'R') rows.push(tlRow({ time: '14:00', t: 'Walk to 8,500 steps', s: 'Easy pace', on: E.done(n, 'steps'), right: chkBtn(n, 'steps', E.done(n, 'steps')) }));
    meal(3, '15:45', (k === 'SH' || k === 'SE') ? ' Swim day: 750 mL water with ¼ tsp salt and lemon alongside.' : '');
    meal(4, '17:45', ' Veg into the air fryer at 17:45, eat at 18:00.');
    rows.push(tlRow({ time: 'Any', t: 'Supplements', s: 'Creatine 5 g, B12, vitamin D. Magnesium with Meal 4, omega-3.', on: E.done(n, 'supp'), a: 'sheet', attrs: 'data-v="supp"', right: chkBtn(n, 'supp', E.done(n, 'supp')) }));
    rows.push(tlRow({ time: 'Any', t: 'Mobility, 4 min', s: '2 min knee-to-wall ankle rocks, 2 min doorway chest stretch. Tap for the guided timer.', on: E.done(n, 'mob'), a: 'mob', attrs: `data-n="${n}"`, right: chkBtn(n, 'mob', E.done(n, 'mob')) }));
    if (k !== 'R') rows.push(tlRow({ time: 'Any', t: '8,500 steps', s: 'Walking counts', on: E.done(n, 'steps'), right: chkBtn(n, 'steps', E.done(n, 'steps')) }));
    if (E.isPhotoDay(n)) rows.push(tlRow({ time: 'Any', t: 'Progress photos', s: 'Every second week. Same light, same spot, same time.', on: E.done(n, 'photo'), right: chkBtn(n, 'photo', E.done(n, 'photo')) }));
    if (E.isAnkleTestDay(n)) rows.push(tlRow({ time: 'Any', t: 'Ankle test', s: 'Five checks to unlock jumps', on: E.done(n, 'ankletest'), a: 'sheet', attrs: `data-v="ankle" data-arg="${n}"`, right: `<button class="btn xs" data-a="sheet" data-v="ankle" data-arg="${n}">${E.done(n, 'ankletest') ? (S().ankle.tests[n].pass ? 'Passed' : 'Logged') : 'Open'}</button>` }));
    if (E.isCheckin(n)) rows.push(tlRow({ time: 'Any', t: n === 84 ? 'Finish check-in' : 'Check-in', s: '7-day average, waist, lifts', on: E.done(n, 'check'), a: 'sheet', attrs: `data-v="checkin" data-arg="${n}"`, right: `<button class="btn xs" data-a="sheet" data-v="checkin" data-arg="${n}">${E.done(n, 'check') ? 'Done' : 'Open'}</button>` }));
    rows.push(tlRow({ time: '18:30', t: 'Set up tomorrow', s: 'Wash today’s boxes. Banana and a shake pack out.' }));
    rows.push(tlRow({ time: '19:30', t: 'In bed', s: 'Up at 04:00', on: E.done(n, 'bed'), right: chkBtn(n, 'bed', E.done(n, 'bed')) }));
    return rows.join('');
  }

  function prestart(t) {
    const days = 1 - t, b2 = 2, S0 = S();
    const wo = E.workout(1);
    return `<div class="page" style="${U.accStyle('red')}">
      <div class="hero">${U.heroPlate(days === 1 ? '1' : days, 'white', 0, days === 1 ? 'Tomorrow' : 'Days to go')}
        <div class="grow"><div class="when">${E.fmtDate(1, true)}</div><h1 style="margin-top:6px">${days === 1 ? 'Day 1 is tomorrow' : `Day 1 in ${days} days`}</h1><div class="mu sm" style="margin-top:4px">Gym A first, then the plan runs 84 days to ${E.fmtDate(84)}.</div></div></div>
      <div class="go" style="${U.accStyle('white')}"><div class="go-top" style="padding-bottom:0"><div class="grow"><h3>${days === 1 ? 'Tonight' : 'The night before Day 1'}: the 2-day starter batch</h3><div class="meta">${esc(D.STARTER)}</div></div></div>
        <div class="go-body"><ul><li><b>R</b><span>Rice ${E.rice(b2)} g dry, water ${E.riceWater(b2)} mL</span></li><li><b>2</b><span>Soya 100 g, onion 120 g, tomato 100 g, veg 300 g</span></li><li><b>4</b><span>Tofu 180 g, paneer 130 g, lentils 70 g, veg bag 300 g</span></li><li><b>1</b><span>2 shake packs</span></li></ul>
        <div style="margin-top:14px"><button class="btn pri wide" data-a="cookStarter">${U.I.play}${S0.log[0] && S0.log[0].cook && S0.log[0].cook.done ? 'Starter batch done' : 'Start the starter batch'}</button></div></div></div>
      <div class="go"><div class="go-top"><div class="go-fig">${U.rig('legpress', 'a', '', 30)}</div><div class="grow"><h3>Day 1: Gym A</h3><div class="meta">About 70 minutes while you find your weights. Leave at 11:00.</div></div></div>
        <div class="go-body"><ul>${wo.items.map(it => `<li><b>${it.n}</b><span>${fmtSlotLine(it)}</span></li>`).join('')}</ul>
        <div class="row-flex" style="margin-top:14px"><button class="btn grow" data-a="sheet" data-v="day1">Day 1, step by step</button><button class="btn grow" data-a="dayGo" data-v="1">Preview Day 1</button></div></div></div>
      <div class="sec"><h2>Starting numbers</h2><p class="lead">Optional. The finish line is your waist 5 cm under this, or a 7-day average of 86.0 kg.</p>
        <div class="row-flex" style="margin-top:12px"><div class="grow"><div class="xs mu" style="margin-bottom:5px">Body weight, kg</div><input class="inp" type="number" inputmode="decimal" step="0.1" value="${S0.base.weight || ''}" data-in="base" data-k="weight" aria-label="Starting body weight in kg"></div><div class="grow"><div class="xs mu" style="margin-bottom:5px">Waist at the navel, cm</div><input class="inp" type="number" inputmode="decimal" step="0.1" value="${S0.base.waist || ''}" data-in="base" data-k="waist" aria-label="Starting waist in cm"></div></div></div>
      <div class="sec"><h2>Shop for week 1</h2><p class="lead">One fresh shop a week. The list is on the Food tab.</p><button class="btn" style="margin-top:10px" data-a="goFood" data-v="shop">Open the shopping list</button></div>
    </div>`;
  }

  function finished() {
    const c = E.counts(), ci = E.checkin(84), lv = E.level(E.xp());
    return `<div class="page" style="${U.accStyle('yellow')}">
      <div class="hero">${U.heroPlate('84', 'yellow', 1, 'Done')}<div class="grow"><h1>84 days, done</h1><div class="mu sm" style="margin-top:6px">${c.gyms} gym sessions, ${c.swims} swims, ${c.cooks} cook days, ${c.meals} meals logged. The bar is at ${lv.bar} kg.</div></div></div>
      <div class="sec"><h2>The finish line</h2><div class="note"><b>${E.VERDICT.finish[0]}.</b> ${E.VERDICT.finish[1]}</div>
      <dl class="kv" style="margin-top:12px"><dt>7-day average</dt><dd>${ci.now !== null ? U.f1(ci.now) + ' kg' : '–'}</dd><dt>Waist</dt><dd>${ci.wNow !== null ? U.f1(ci.wNow) + ' cm' : '–'}${ci.w0 !== null ? ` (started ${U.f1(ci.w0)})` : ''}</dd></dl></div>
      <div class="sec"><button class="btn wide" data-a="dayGo" data-v="84">Open Day 84</button></div></div>`;
  }

  /* ---------- today actions ---------- */
  U.A.dayGo = el => {
    const v = el.dataset.v;
    if (v === 'today') U.dayN = null;
    else U.dayN = E.clampN(+v);
    U.tab = 'today'; U.render();
  };
  U.A.chk = el => {
    const n = +el.dataset.n, k = el.dataset.k;
    if (k === 'gym' || k === 'swim' || k === 'cook') { U.A.startSession({ dataset: { n } }); return; }
    const on = E.toggle(n, k);
    if (on) { U.sfx.clink(); U.buzz(12); }
    U.refresh();
    const b = U.$(`.chk[data-k="${k}"][data-n="${n}"]`); if (b && on) b.classList.add('pop');
  };
  U.A.weigh = el => {
    const n = +el.dataset.n, v = parseFloat(el.value), L = E.day(n);
    if (isNaN(v)) delete L.w; else { L.w = Math.round(v * 10) / 10; U.sfx.clink(); }
    E.save(); U.refresh();
  };
  U.A.waist = el => {
    const n = +el.dataset.n, v = parseFloat(el.value), L = E.day(n);
    if (isNaN(v)) delete L.waist; else { L.waist = Math.round(v * 10) / 10; U.sfx.clink(); }
    E.save(); U.refresh();
  };
  U.A.base = el => { const v = parseFloat(el.value); if (isNaN(v)) delete S().base[el.dataset.k]; else S().base[el.dataset.k] = v; E.save(); };
  U.A.ankleAM = el => {
    const n = +el.dataset.n, v = +el.dataset.v, L = E.day(n);
    L.ankleAM = L.ankleAM === v ? undefined : v; E.save(); U.refresh();
    if (v >= 3 && L.ankleAM === v && !E.ankleHold(n)) U.confirm('Ankle 3/10 or more', 'The stop rule: stop jumps and split squats now. For 7 days do leg press with feet higher, leg curl and calf holds, then pass the ankle test again.', 'Start the 7-day hold', 'Not now', () => { S().ankle.holdFrom = n; E.save(); U.refresh(); });
  };
  U.A.jog = el => { S().ankle.jog[el.dataset.d] = +el.dataset.v; E.save(); U.refresh(); };
  U.A.moveDay = el => {
    const n = +el.dataset.n;
    if (n < 1 || n >= 84) return;
    const warn = E.swapWarn(n, n + 1);
    const go = () => { E.swap(n, n + 1); U.toast(`Moved: Day ${n} is now ${E.session(n).name}, Day ${n + 1} is ${E.session(n + 1).name}`); U.refresh(); };
    if (warn) U.confirm('Back-to-back gym days', warn, 'Move anyway', 'Cancel', go); else go();
  };
  U.A.swapDays = el => {
    const a = +el.dataset.a1, b = +el.dataset.a2, warn = E.swapWarn(a, b);
    const go = () => { E.swap(a, b); U.toast(`Swapped Days ${a} and ${b}`); U.refresh(); };
    if (warn) U.confirm('Back-to-back gym days', warn, 'Swap anyway', 'Cancel', go); else go();
  };
  U.A.undoMove = el => {
    const n = +el.dataset.n, sw = S().swaps;
    const m = Object.keys(sw).map(Number).find(d => sw[d] === n);
    if (m) E.swap(n, m); else if (sw[n] !== undefined) E.swap(n, sw[n]);
    U.toast('Back to the original plan'); U.refresh();
  };
  U.A.flag = el => {
    const f = el.dataset.f, n = +el.dataset.n;
    if (f === 'easy') S().flags.easyFrom = S().flags.easyFrom === n ? undefined : n;
    if (f === 'shoulder') S().flags.shoulderFrom = S().flags.shoulderFrom === n ? undefined : n;
    if (f === 'ankle') S().ankle.holdFrom = S().ankle.holdFrom === n ? undefined : n;
    if (f === 'busy') { const w = E.week(n); S().busy[w] = !S().busy[w]; }
    E.save(); U.refresh();
  };
  U.A.goFood = el => { U.tab = 'food'; U.sub.food = el.dataset.v; U.render(); };
  U.A.openPlan = () => { U.tab = 'plan'; U.render(); };
  U.A.cookStarter = () => U.openOv('cook', { n: 0, idx: 2 });

  /* ================= PLAN ================= */
  U.V.plan = () => {
    const t = E.todayN(), cw = E.week(E.clampN(t));
    let cal = '';
    D.PHASES.forEach(ph => {
      cal += `<div class="phase-lab">${ph.name}, week${ph.from === ph.to ? '' : 's'} ${ph.from}${ph.from === ph.to ? '' : '–' + ph.to}. <span class="mu2" style="font-weight:500">${esc(ph.line)}</span></div>`;
      for (let w = ph.from; w <= ph.to; w++) {
        let row = `<div class="cal-wk ${w === cw && t >= 1 && t <= 84 ? 'cur' : ''}"><div class="wl">W${w}</div>`;
        for (let n = (w - 1) * 7 + 1; n <= w * 7; n++) {
          const k = E.kind(n), s = E.session(n);
          const sessDone = E.done(n, k === 'R' ? 'cook' : (k === 'SH' || k === 'SE') ? 'swim' : 'gym');
          const cls = [KCOL(k), n < t ? 'past' : '', sessDone ? 'done' : '', n === t ? 'today' : '', E.isCheckin(n) ? 'ci' : '', S().swaps[n] !== undefined ? 'moved' : ''].join(' ');
          row += `<button class="cp ${cls}" data-a="sheet" data-v="day" data-arg="${n}" aria-label="Day ${n}, ${esc(s.name)}"><span>${n}</span></button>`;
        }
        cal += row + '</div>';
      }
    });
    const legend = ['A', 'B', 'SH', 'SE', 'R'].map(k => `<span><i class="dot" style="--c:${U.ACC[KCOL(k)]}"></i>${D.KINDS[k].name}</span>`).join('') + '<span><i class="dot" style="--c:transparent;box-shadow:0 0 0 2px var(--mu)"></i>Check-in</span>';
    const W = Math.min(12, Math.max(1, cw));
    const d1 = E.dateOf(1), d84 = E.dateOf(84);
    return `<div class="page">
      <div class="row-flex"><div class="grow"><h1 class="big-title">84 days</h1><div class="mu sm">${E.fmtDate(1)}, ${d1.getFullYear()} to ${E.fmtDate(84)}, ${d84.getFullYear()}. Each plate is one day; its colour is the session.</div></div>
      ${t >= 1 && t <= 84 ? `<div style="text-align:right"><div class="num" style="font-size:30px;line-height:1">${t}</div><div class="xs mu">of 84</div></div>` : ''}</div>
      <div class="legend">${legend}</div>
      <div class="cal">${cal}</div>
      <p class="xs mu" style="margin-top:8px">Tap a plate to see the day or move its session. A green dot means the session is logged.</p>
      <div class="sec"><h2>Week ${W}: ${E.phase(W).name}</h2>${weekKV(W)}</div>
      <div class="sec"><h2>How it gets harder</h2><p class="lead">Same exercises for all 12 weeks. What changes is your effort, your sets, and the power block: up to 8 minutes of throws, jumps or sprints after the warm-up on the first two gym days of each week.</p>
        <div class="list" style="margin-top:10px">${Array.from({ length: 12 }, (_, i) => i + 1).map(w => `<div class="li" data-a="sheet" data-v="week" data-arg="${w}"><div class="n">${w}</div><div class="grow"><div class="t">Week ${w}, Days ${(w - 1) * 7 + 1}–${w * 7}</div><div class="s">${esc(D.WEEKS[w].rir)} in the tank. ${esc(D.WEEKS[w].power)}</div></div>${U.I.chev}</div>`).join('')}</div>
        <p class="xs mu" style="margin-top:8px">Reps left = how many more clean reps you could have done when you stop the set. Small lifts are everything after the big lifts.</p></div>
      <div class="sec"><h2>Every day</h2><ul class="bul">${D.EVERYDAY.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="sec"><h2>Rest days</h2><ul class="bul">${D.RESTDAY.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="sec"><h2>Cook days and batches</h2><p class="lead">${esc(D.BATCH_NOTE)}</p></div>
    </div>`;
  };
  function weekKV(w) {
    const W = D.WEEKS[w];
    return `<dl class="kv"><dt>Reps left</dt><dd>${esc(W.rir)}</dd><dt>Big lifts</dt><dd>${esc(W.big)}</dd><dt>Gym B no. 4</dt><dd>${esc(W.squat)}</dd><dt>Power block</dt><dd>${esc(W.power)}</dd><dt>Also</dt><dd>${esc(W.also)}</dd></dl>`;
  }
  U.SH.week = w => ({ title: `Week ${w}, Days ${(w - 1) * 7 + 1}–${w * 7}`, body: `<p class="lead" style="margin-bottom:12px">${E.phase(+w).name}: ${esc(E.phase(+w).line)}</p>${weekKV(+w)}` });
  U.SH.day = arg => {
    const n = +arg, s = E.session(n), k = s.k, w = E.week(n), sc = E.score(n), moved = S().swaps[n] !== undefined;
    let det = '';
    if (s.test) det = `<ul class="bul">${D.TEST_DAY.map(x => `<li>${esc(x.what)}</li>`).join('')}</ul>`;
    else if (k === 'A' || k === 'B') { const wo = E.workout(n); det = `<ul class="bul">${wo.power.length ? `<li>Power: ${wo.power.map(p => `${esc(D.POWER_MOVES[p.id].name)} ${p.sets}`).join(', ')}</li>` : ''}${wo.items.map(it => `<li>${it.n}. ${fmtSlotLine(it)}</li>`).join('')}${wo.jog ? '<li>15-min easy treadmill jog after</li>' : ''}</ul>`; }
    else if (k === 'SH' || k === 'SE') { const sp = E.swimPlan(n); det = `<ul class="bul">${(s.swimTest ? D.SWIM.test : sp.parts.map(p => `${p.what}${p.target ? ` at ${mmss(p.target)}/100 m` : ''}`)).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; }
    else det = `<p class="tx2">Cook ${s.batch.label.toLowerCase()}, ${s.batch.days} days (${s.batch.feeds}). Walk to 8,500 steps. No gym, no extra workouts.</p>`;
    return { title: `Day ${n}: ${esc(s.name)}`, style: U.accStyle(s.col), body: `
      <div class="row-flex"><div class="pl ${s.col}" style="width:54px;height:54px"><span class="num" style="font-size:22px">${n}</span></div><div class="grow"><div class="b">${E.fmtDate(n, true)}</div><div class="mu sm">Week ${w}, ${E.phase(w).name}. ${sc.done} of ${sc.total} done.</div>${s.tags.length ? `<div class="tags">${s.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}</div></div>
      <div style="margin-top:14px">${det}</div>
      ${moved ? `<div class="banner y"><span class="ic">↔</span><div>This day’s session was moved here from Day ${S().swaps[n]}.</div></div>` : ''}
      <div class="row-flex wrap" style="margin-top:16px"><button class="btn pri grow" data-a="openDay" data-n="${n}">Open Day ${n}</button>
      ${n < 84 ? `<button class="btn grow" data-a="moveDay" data-n="${n}">${U.I.swap}Swap with Day ${n + 1}</button>` : ''}
      ${moved ? `<button class="btn ghost grow" data-a="undoMove" data-n="${n}">Undo move</button>` : ''}</div>
      <p class="xs mu" style="margin-top:12px">Missed a gym day? Do it on the next free day and keep the A/B order. Never two gym days in a row.</p>` };
  };
  U.A.openDay = el => { U.dayN = +el.dataset.n; U.tab = 'today'; U.sheets = []; if (G.Rig && G.Rig.unmountAll) G.Rig.unmountAll(U.$('#sheet-root')); U.$('#sheet-root').innerHTML = ''; U.render(); };

  /* ================= TRAIN ================= */
  const nextOf = kind => { const t = E.clampN(E.todayN()); for (let n = t; n <= 84; n++) if (E.kind(n) === kind && !E.isTestDay(n)) return n; for (let n = 1; n <= 84; n++) if (E.kind(n) === kind) return n; return 1; };
  const seg = (t, opts) => `<div class="seg" role="tablist">${opts.map(([v, l]) => `<button class="${U.sub[t] === v ? 'on' : ''}" data-a="sub" data-t="${t}" data-v="${v}" role="tab" aria-selected="${U.sub[t] === v}">${l}</button>`).join('')}</div>`;
  U.V.train = () => {
    const sub = U.sub.train;
    let body = '';
    if (sub === 'A' || sub === 'B') body = trainGym(sub);
    else if (sub === 'power') body = trainPower();
    else if (sub === 'pool') body = trainPool();
    else if (sub === 'rules') body = trainRules();
    else body = trainTests();
    return `<div class="page"><h1 class="big-title">Train</h1>${seg('train', [['A', 'Gym A'], ['B', 'Gym B'], ['power', 'Power'], ['pool', 'Pool'], ['rules', 'Rules'], ['tests', 'Tests']])}${body}</div>`;
  };
  const exRow = (e, n, col) => {
    const h = E.history(e.id), last = h[h.length - 1];
    const wt = last ? `Last: ${fw(Math.max.apply(null, last.sets.map(s => s.w)))} ${last.u} × ${last.sets.map(s => s.r).join(', ')}` : `Start: ${esc(e.ex.startTxt)}`;
    return `<div class="li" data-a="sheet" data-v="ex" data-arg="${e.id}|${n}"><div class="n">${e.key}</div><div class="fig">${U.rig(e.ex.rig, col, '', 30)}</div><div class="grow"><div class="t">${esc(e.ex.name)}</div><div class="s">${e.sets} × ${range(e)}${e.ex.each ? ' each side' : ''}, rest ${mmss(e.rest)}</div><div class="s">${wt}</div></div>${U.I.chev}</div>`;
  };
  function trainGym(k) {
    const n = nextOf(k), wo = E.workout(n), col = k === 'A' ? 'a' : 'b';
    const lead = k === 'A' ? 'Full body. Day 1 is Gym A, then it alternates with B. About 55–60 minutes in weeks 1–4 and 65–70 once jumps start.' : 'Full body, alternating with A. Same length as Gym A. First one is Day 4.';
    const rirRow = [['Week 1', '3', [1]], ['Weeks 2–4', '2', [2, 3, 4]], ['Weeks 5 and 7', '2 big, 1 small', [5, 7]], ['Week 6', '4, easy week', [6]], ['Weeks 8–11', '1', [8, 9, 10, 11]], ['Week 12', '3', [12]]];
    return `<p class="lead" style="margin-top:14px">${lead}</p><p class="xs mu" style="margin-top:6px">Sets and reps shown for Day ${n}, week ${wo.w}.</p><button class="btn xs" style="margin-top:10px" data-a="sheet" data-v="plates" data-arg="">Plate calculator</button>
      <div class="sec"><h2>Warm-up, 7 minutes</h2><div class="list">${D.WARMUP.map((x, i) => `<div class="li"><div class="n">${i + 1}</div>${x.rig ? `<div class="fig">${U.rig(x.rig, 'warm', '', 30)}</div>` : '<div class="fig" style="display:grid;place-items:center;height:60px" ><span class="num mu" style="font-size:22px">½ ¾</span></div>'}<div class="grow"><div class="t">${esc(x.name)}</div>${x.how ? `<div class="s">${esc(x.how)}</div>` : ''}</div></div>`).join('')}</div></div>
      <div class="sec"><h2>Then the power block</h2><p class="lead">On the first two gym days of each week. This week: ${esc(D.WEEKS[wo.w].power)}</p></div>
      <div class="sec"><h2>Exercises</h2><div class="list">${wo.items.map(it => it.exs.map(e => exRow(e, n, col)).join('') + (it.pair ? `<div class="xs mu" style="padding:6px 0 10px 38px;border-bottom:1px solid var(--line)">Pair: alternate one set of each, ${mmss(it.rest)} rest in between.</div>` : '')).join('')}</div>
        <p class="sm tx2" style="margin-top:10px">${esc(D.BIG_RULE[k])} Numbers are sets × reps. ${esc(D.EVERY_REP)}</p></div>
      <div class="sec"><h2>Reps left in the tank</h2><p class="lead" style="margin-bottom:8px">How many more clean reps you could have done when you stop the set. Face pulls and Pallof presses always stop 2 short.</p><table class="t"><tbody>${rirRow.map(r => `<tr class="${r[2].includes(wo.w) ? 'cur' : ''}"><td>${r[0]}${r[2].includes(wo.w) ? ' (this week)' : ''}</td><td class="r num" style="font-size:16px">${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function trainPower() {
    const t = E.clampN(E.todayN()), w = E.week(t);
    let nx = 0; for (let n = t; n <= 84; n++) if (E.powerList(n).length) { nx = n; break; }
    const pl = nx ? E.powerList(nx) : [];
    return `<p class="lead" style="margin-top:14px">Up to 8 minutes of throws, jumps or sprints after the warm-up, on the first two gym days of each week. Jumps only after the Day 28 ankle test passes; sprints only after both week-6 jogs felt fine the next morning.</p>
      ${nx ? `<div class="sec"><h2>Next power block: Day ${nx}</h2><div class="list">${pl.map(p => `<div class="li" data-a="sheet" data-v="move" data-arg="${p.id}"><div class="fig">${U.rig(D.POWER_MOVES[p.id].rig, 'power', '', 30)}</div><div class="grow"><div class="t">${esc(D.POWER_MOVES[p.id].name)} ${p.sets}</div><div class="s">${p.note ? esc(p.note) + '. ' : ''}${p.locked ? `Jumps locked (${p.locked}).` : ''}${p.swapped ? 'Sprints locked until both jogs are logged at 1/10 or less.' : ''}</div></div>${U.I.chev}</div>`).join('')}</div></div>` : ''}
      <div class="sec"><h2>Status</h2><dl class="kv"><dt>Jumps</dt><dd>${E.jumpsOK(Math.max(29, t + 1)) ? '<span style="color:var(--ok)">Unlocked</span>' : 'Locked until the ankle test passes'}</dd><dt>Sprints</dt><dd>${E.sprintsOK(t) ? '<span style="color:var(--ok)">Unlocked</span>' : 'Locked until both week-6 jogs are logged at 1/10 or less'}</dd><dt>This week</dt><dd>${esc(D.WEEKS[w].power)}</dd></dl></div>
      <div class="sec"><h2>All the moves</h2><div class="list">${Object.keys(D.POWER_MOVES).map(id => `<div class="li" data-a="sheet" data-v="move" data-arg="${id}"><div class="fig">${U.rig(D.POWER_MOVES[id].rig, 'power', '', 30)}</div><div class="grow"><div class="t">${esc(D.POWER_MOVES[id].name)}</div><div class="s">${esc(D.POWER_MOVES[id].how)}</div></div>${U.I.chev}</div>`).join('')}</div></div>`;
  }
  U.SH.move = id => {
    const m = D.POWER_MOVES[id];
    const weeks = Object.keys(D.POWER).filter(w => { const P = D.POWER[w]; return [].concat(P.all || [], P.s1 || [], P.s2 || []).some(p => p.id === id); });
    return { title: esc(m.name), body: `<div class="stage" style="margin:0" data-a="rigToggle">${U.rig(m.rig, 'power')}<span class="tapnote">Tap to pause</span></div><p class="tx2" style="margin-top:12px">${esc(m.how)}</p>${weeks.length ? `<p class="sm mu" style="margin-top:10px">In the plan: week${weeks.length > 1 ? 's' : ''} ${weeks.join(', ')}.</p>` : ''}${ytBtn(m.name)}` };
  };
  const ytBtn = q => `<div style="margin-top:14px"><button class="vid" data-a="ext" data-url="https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' proper form')}">${U.I.yt}Watch form videos on YouTube</button></div>`;
  U.A.rigToggle = el => { const r = el.querySelector('[data-rig]'); const p = G.Rig.toggle(r); const tn = el.querySelector('.tapnote'); if (tn) tn.textContent = p ? 'Tap to pause' : 'Paused, tap to play'; };
  function trainPool() {
    const t = E.clampN(E.todayN()), p = E.pace(Math.max(1, t)) || E.pace(84);
    const hs = E.swimPlan(nextOf('SH')), es = E.swimPlan(nextOf('SE'));
    const swimList = sp => sp.parts.map(x => `<div class="swpart"><span class="m">${x.m}</span><div><div class="b sm">${esc(x.what)}</div><div class="xs mu">${esc(x.note)}</div></div><span class="num" style="font-size:18px;color:var(--acc)">${x.target ? mmss(x.target) : ''}</span></div>`).join('');
    const tests = Object.keys(S().swim).map(Number).sort((a, b) => a - b);
    return `<div style="${U.accStyle('yellow')}">
      <div class="go" style="margin-top:14px"><div class="go-top"><div class="go-fig">${U.rig('swim', 'swim', '', 30)}</div><div class="grow"><div class="xs mu">Test pace per 100 m</div><div class="pace" style="font-size:40px;line-height:1.05">${p ? mmss(p) : '–:––'}</div><div class="meta">${p ? `Easy-swim pace ${mmss(p + 8)}` : 'Set on Day 2, then again on Days 37 and 79'}</div></div></div>
      <div class="go-body"><button class="btn wide" data-a="sheet" data-v="swimtest" data-arg="${tests.length ? tests[tests.length - 1] : 2}">Log or edit a swim test</button></div></div>
      <div class="sec"><h2>Hard swim, effort 8/10</h2><p class="lead">45 min in the water, about 1,600 m. From Day 43 the main set becomes 5 × 200 m (1,700 m total).</p><div style="margin-top:6px">${swimList(hs)}</div></div>
      <div class="sec"><h2>Easy swim, effort 5/10</h2><p class="lead">45 min in the water, about 1,800 m. Test pace slower than 2:15? Swim 4 × 200 m.</p><div style="margin-top:6px">${swimList(es)}</div></div>
      <div class="sec"><h2>Swim test</h2><p class="lead">Day 2, then again on Days 37 and 79. It sets your test pace for both swims.</p><ol class="steps" style="margin-top:8px">${D.SWIM.test.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <div class="note" style="margin-top:10px">Test pace per 100 m = (400 time − 200 time) ÷ 2. Example: 7:00 and 3:20 gives (420 − 200) ÷ 2 = 110 s, so 1:50 per 100 m. Easy-swim pace is then 1:58.</div></div>
      <div class="sec"><h2>Pool rules</h2><ul class="bul">${D.SWIM.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
  }
  function trainRules() {
    const t = E.clampN(E.todayN()), w = E.week(t);
    return `<div class="sec" style="margin-top:16px"><h2>Day 1 starting weights</h2><table class="t"><thead><tr><th>Exercise</th><th>Start at</th><th>In pounds</th></tr></thead><tbody>${D.START_TABLE.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
        <p class="sm tx2" style="margin-top:10px">${esc(D.FIND_WEIGHT)}</p><p class="sm tx2" style="margin-top:8px">${esc(D.UNIT_NOTE)}</p></div>
      <div class="sec"><h2>Adding weight</h2><p class="lead">${esc(D.ADD_RULE)}</p><table class="t" style="margin-top:10px"><tbody>${D.ADD_EXAMPLE.map(r => `<tr><td>${r[0]}</td><td class="num" style="font-size:15px">${r[1]}</td><td>${r[2]}</td><td class="mu">${r[3]}</td></tr>`).join('')}</tbody></table>
        <p class="sm tx2" style="margin-top:10px">Steps: ${esc(D.STEPS_TXT)} The app does this for you and shows today’s weight on every exercise.</p></div>
      <div class="sec"><h2>Rest, timed</h2><table class="t"><tbody>${D.REST_TABLE.map(r => `<tr><td>${r[0]}</td><td class="r num" style="font-size:16px">${r[1]}</td></tr>`).join('')}</tbody></table></div>
      <div class="sec"><h2>When a week goes sideways</h2>${D.SIDEWAYS.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}
        <div class="row-flex" style="margin-top:12px"><div class="grow"><div class="b">Busy week mode, week ${w}</div><div class="xs mu">Drops the last set of each small lift this week.</div></div><button class="toggle ${S().busy[w] ? 'on' : ''}" data-a="flag" data-f="busy" data-n="${t}" role="switch" aria-checked="${!!S().busy[w]}" aria-label="Busy week mode"></button></div>
        <p class="sm tx2" style="margin-top:12px">${esc(D.LOG_RULE)}</p></div>
      <div class="sec"><h2>Day 1, step by step</h2><ol class="steps">${D.DAY1.map(r => `<li><b>${esc(r[0])}.</b> ${esc(r[1])}</li>`).join('')}</ol></div>`;
  }
  function trainTests() {
    const t = E.clampN(E.todayN());
    return `<div class="sec" style="margin-top:16px"><h2>Day 28 ankle test</h2><p class="lead">Pass all five to unlock jumps from Day 29.</p><ol class="steps" style="margin-top:6px">${D.ANKLE_TEST.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="note" style="margin-top:10px">${esc(D.ANKLE_FAIL)}</div>
        <button class="btn wide" style="margin-top:12px" data-a="sheet" data-v="ankle" data-arg="${Math.max(28, t)}">Open the ankle test</button>
        ${Object.keys(S().ankle.tests).length ? `<p class="sm mu" style="margin-top:8px">Logged: ${Object.keys(S().ankle.tests).map(d => `Day ${d} ${S().ankle.tests[d].pass ? 'passed' : 'not yet'}`).join(', ')}.</p>` : ''}</div>
      <div class="sec"><h2>Day 83 test day</h2><p class="lead">${esc(D.TEST_DAY_NOTE)}</p><ul class="bul" style="margin-top:8px">${D.TEST_DAY.map(x => `<li>${esc(x.what)}</li>`).join('')}</ul></div>
      <div class="sec"><h2>Stop rules</h2><p class="lead">They protect the ankle and shoulders, and override everything else in the plan.</p>
        ${D.STOP.map((r, i) => `<div class="note ${i < 3 ? 'r' : ''}" style="margin-top:8px"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}
        <div class="list" style="margin-top:14px">
          ${[['ankle', 'Ankle hold, 7 days', E.ankleHold(t), S().ankle.holdFrom], ['shoulder', 'Shoulder hold, 7 days', E.shoulderHold(t), S().flags.shoulderFrom], ['easy', '5 easy days (run down)', E.easyActive(t), S().flags.easyFrom]].map(([f, l, on, from]) => `<div class="li"><div class="grow"><div class="t">${l}</div><div class="s">${on ? `On since Day ${from}` : 'Off'}</div></div><button class="toggle ${on ? 'on' : ''}" data-a="flag" data-f="${f}" data-n="${on ? from : t}" role="switch" aria-checked="${!!on}" aria-label="${l}"></button></div>`).join('')}
        </div></div>`;
  }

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

  /* ================= FUEL ================= */
  U.V.food = () => {
    const sub = U.sub.food;
    const body = { today: fuelToday, recipes: fuelRecipes, cook: fuelCook, shop: fuelShop, kitchen: fuelKitchen, fixes: fuelFixes }[sub] || fuelToday;
    return `<div class="page"><h1 class="big-title">Food</h1>${seg('food', [['today', 'Menu'], ['recipes', 'Recipes'], ['cook', 'Cook'], ['shop', 'Shop'], ['kitchen', 'Kitchen'], ['fixes', 'Fixes']])}${body()}</div>`;
  };
  const LVL_NAME = l => l === 0 ? 'Normal' : l < 0 ? `Cut Toggle${l < -1 ? ' × ' + -l : ''}` : `Fuel Boost${l > 1 ? ' × ' + l : ''}`;
  function fuelToday() {
    const n = E.clampN(E.todayN()), m = E.dayMacros(n), L = S().riceLvl;
    const ms = D.MEALS.map(x => E.mealMacros(x.n, n));
    const tot = ms.reduce((a, b) => a + b.kcal, 0);
    return `<p class="lead" style="margin-top:14px">One menu, the same every day, for at least the first 28 days. It’s your LockIn app’s Rotation A with the spirulina taken out.</p>
      <div class="macros"><div class="macro"><div class="num">${U.fmtK(m.kcal)}</div><div class="lb">kcal</div></div><div class="macro"><div class="num">${m.p}</div><div class="lb">g protein</div></div><div class="macro"><div class="num">${m.c}</div><div class="lb">g carbs</div></div><div class="macro"><div class="num">${m.f}</div><div class="lb">g fat</div></div></div>
      <div class="mbar">${D.MEALS.map((x, i) => `<i style="--c:${U.MC['m' + x.n]};flex:${ms[i].kcal / tot}"></i>`).join('')}</div>
      <div style="margin-top:6px">${D.MEALS.map((x, i) => `<div class="meal" style="--c:${U.MC['m' + x.n]}" data-a="sheet" data-v="meal" data-arg="${x.n}|${n}"><span class="bar"></span><div><div class="xs mu">${x.time}, Meal ${x.n}</div><div class="b">${esc(x.name)}</div><div class="xs mu">${esc(x.how)}</div></div><div class="k">${ms[i].kcal}<small>${ms[i].p} g protein</small></div></div>`).join('')}</div>
      <p class="xs mu" style="margin-top:8px">From Day 8 the shake gets 12 g chia (about 2,630 kcal). ${esc(D.LOCKIN)}</p>
      <div class="sec"><h2>Rice level: ${LVL_NAME(L)}</h2><p class="lead">Only rice changes at a check-in. 4-day batch: ${E.rice(0)} g dry rice. 3-day batch: ${E.rice(1)} g.</p><button class="btn sm" style="margin-top:10px" data-a="sheet" data-v="rice">Change rice level</button></div>
      <div class="sec"><h2>Supplements</h2>${suppHTML()}</div>
      <div class="sec"><h2>Why one menu, not a rotation</h2>${D.WHY_ONE.map(r => `<div class="note"><b>${r[0]}.</b> ${esc(r[1])}</div>`).join('')}</div>
      <div class="sec"><h2>Why 2,600 and not 2,450</h2><p class="tx2">${esc(D.WHY_2600)}</p><p class="sm mu" style="margin-top:8px">Bored after Day 28? Change the spices, not the grams (Fixes tab).</p></div>
      <div class="sec"><h2>Why Rotation A</h2><ul class="bul">${D.WHY_A.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  }
  const suppHTML = () => [['Take daily', D.SUPPS.daily, 'var(--ok)'], ['Finish, then don’t rebuy', D.SUPPS.finish, 'var(--yellow)'], ['Stop now', D.SUPPS.stop, 'var(--bad)']].map(([h, l, c]) => `<div class="b sm" style="margin:12px 0 4px;color:${c}">${h}</div>${l.map(r => `<div class="li" style="padding:8px 0"><span class="dot" style="--c:${c}"></span><div class="grow"><div class="t" style="font-size:14.5px">${esc(r[0])}</div><div class="s">${esc(r[1])}</div></div></div>`).join('')}`).join('');
  U.SH.supp = () => ({ title: 'Supplements', body: suppHTML() });
  U.SH.rice = () => ({ title: 'Rice level', body: `<p class="tx2">Each step is 40 g of dry rice a day (about 150 kcal), the same as LockIn’s toggles. Water stays at about 1.5 mL per gram of rice. Change it at a check-in, not day to day.</p>
    <table class="t" style="margin-top:12px"><thead><tr><th>Level</th><th class="r">4 days</th><th class="r">3 days</th><th class="r">kcal a day</th></tr></thead><tbody>${[-2, -1, 0, 1, 2].map(l => `<tr class="${S().riceLvl === l ? 'cur' : ''}"><td>${LVL_NAME(l)}</td><td class="r">${D.RICE_BASE[0] + D.RICE_PER_LVL[0] * l} g</td><td class="r">${D.RICE_BASE[1] + D.RICE_PER_LVL[1] * l} g</td><td class="r">${l > 0 ? '+' : ''}${l * 150}</td></tr>`).join('')}</tbody></table>
    <div class="chips" style="margin-top:14px">${[-2, -1, 0, 1, 2].map(l => `<button class="chipb ${S().riceLvl === l ? 'on y' : ''}" data-a="setRice" data-v="${l}">${l > 0 ? '+' : ''}${l}</button>`).join('')}</div>` });
  U.A.setRice = el => { S().riceLvl = +el.dataset.v; E.save(); U.toast(`Rice level: ${LVL_NAME(S().riceLvl)}`); U.refresh(); };
  function fuelRecipes() {
    const n = E.clampN(E.todayN());
    return `<div class="list" style="margin-top:14px">${D.MEALS.map(x => { const mm = E.mealMacros(x.n, n); return `<div class="li" data-a="sheet" data-v="meal" data-arg="${x.n}|${n}"><div class="pl" style="--c:${U.MC['m' + x.n]};width:46px;height:46px"><span class="num" style="font-size:20px">${x.n}</span></div><div class="grow"><div class="t">${esc(x.name)}</div><div class="s">${x.time}, ${mm.kcal} kcal, ${mm.p} g protein. ${esc(x.how)}.</div></div>${U.I.chev}</div>`; }).join('')}
      ${[['ninja', 'Rice and dal in the Ninja', 'Both pressure-cooker jobs, step by step, and the parts system'], ['batch', 'Batch amounts and setup', 'What to weigh for 4, 3 or 2 days'], ['rhythm', 'Your week', 'The gym-day and cook-day rhythm, and how the batches line up']].map(([v, t, s]) => `<div class="li" data-a="sheet" data-v="${v}"><div class="pl white" style="width:46px;height:46px"><span class="num" style="font-size:16px">${v === 'ninja' ? 'N' : v === 'batch' ? 'g' : '7'}</span></div><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div>${U.I.chev}</div>`).join('')}</div>`;
  }
  U.SH.meal = arg => {
    const [mn, nn] = String(arg).split('|'), n = +nn || E.clampN(E.todayN()), m = D.MEALS[+mn - 1], mm = E.mealMacros(m.n, n), c = U.MC['m' + m.n], L = S().riceLvl;
    const stepsHTML = `<ol class="steps" style="--c:${c}">${m.steps.map(s => `<li><b>${esc(s[0])}.</b> ${esc(s[1])}${s[2] ? ` <button class="btn xs" style="margin-left:4px" data-a="timer" data-l="${esc(s[0])}" data-s="${s[2]}">${U.I.timer}${mmss(s[2])}</button>` : ''}</li>`).join('')}</ol>`;
    const ing = m.ing ? `<table class="t"><tbody>${m.ing.map(r => `<tr><td>${esc(r[0])}</td><td class="r">${esc(r[1])}</td></tr>`).join('')}</tbody></table>` :
      `<table class="t"><thead><tr><th></th><th class="r">${m.n === 2 ? '1 bowl' : '1 plate'}</th><th class="r">4 days</th></tr></thead><tbody>${m.amounts.map(r => {
        const one = (r[0] === 'Basmati, dry' && mm.riceG !== undefined) ? `${mm.riceG} g` : r[1];
        return `${r[3] ? `<tr><td colspan="3" class="b" style="color:${c};padding-top:12px">${r[3]}</td></tr>` : ''}<tr><td>${esc(r[0])}</td><td class="r">${esc(one)}</td><td class="r">${esc(r[2])}</td></tr>`;
      }).join('')}</tbody></table>`;
    const extras = [].concat(m.extra ? [m.extra] : [], m.daily ? [m.daily] : [], m.extras || []);
    return { title: `Meal ${m.n}: ${esc(m.name)}`, body: `
      <div class="row-flex"><div class="pl" style="--c:${c};width:58px;height:58px"><span class="num" style="font-size:24px">${m.n}</span></div><div class="grow"><div class="b">${m.time} ${m.n === 2 ? 'after the gym or pool' : ''}</div><div class="mu sm">${esc(m.how)}</div></div></div>
      <div class="macros"><div class="macro"><div class="num">${mm.kcal}</div><div class="lb">kcal</div></div><div class="macro"><div class="num">${mm.p}</div><div class="lb">g protein</div></div><div class="macro"><div class="num">${mm.c}</div><div class="lb">g carbs</div></div><div class="macro"><div class="num">${mm.f}</div><div class="lb">g fat</div></div></div>
      <p class="xs mu" style="margin-top:6px">${m.leu} g leucine.${m.from8 ? (n >= 8 ? ` Includes 12 g chia (Days 1–7 used 6 g: ${m.kcal} kcal).` : ` From Day 8, with 12 g chia: ${m.from8.kcal} kcal, ${m.from8.p} g protein, ${m.from8.c} g carbs, ${m.from8.f} g fat.`) : ''}${(m.n === 2 || m.n === 4) && L !== 0 ? ` Adjusted for ${LVL_NAME(L)} (${mm.riceG} g dry rice).` : ''}</p>
      <div class="sec" style="margin-top:18px"><h2 class="h3" style="margin-bottom:6px">${m.ing ? 'One serving' : 'Amounts'}</h2>${ing}${m.spices ? `<p class="sm tx2" style="margin-top:10px"><b>Spices, 4-day batch.</b> ${esc(m.spices)}</p>` : ''}</div>
      <div class="sec" style="margin-top:18px"><h2 class="h3" style="margin-bottom:4px">${m.n === 2 || m.n === 4 ? 'On cook day' : 'Method'}</h2>${stepsHTML}</div>
      ${extras.map(x => `<div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:4px">${esc(x.title)}</h2><ol class="steps" style="--c:${c}">${x.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${x.timer ? `<button class="btn xs" style="margin-top:8px" data-a="timer" data-l="Dinner veg" data-s="${x.timer}">${U.I.timer}Veg timer ${mmss(x.timer)}</button>` : ''}</div>`).join('')}
      <div class="sec" style="margin-top:16px"><dl class="kv">${m.equip ? `<dt>Equipment</dt><dd>${esc(m.equip)}</dd>` : ''}<dt>Storage</dt><dd>${esc(m.store)}</dd>${m.timing ? `<dt>Timing</dt><dd>${esc(m.timing)}</dd>` : ''}${m.why ? `<dt>Why it’s here</dt><dd>${esc(m.why)}</dd>` : ''}</dl></div>
      <div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:6px">Get it right</h2><ul class="bul" style="--c:${c}">${m.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` };
  };
  U.SH.ninja = () => ({ title: 'Rice and dal in the Ninja', body: `<p class="tx2">Rice first, then dal. Give the pot a quick rinse in between so no stray rice scorches under the dal.</p>
    <div class="sec" style="margin-top:16px"><h2 class="h3">Rice</h2><table class="t" style="margin-top:6px"><tbody>${[0, 1, 2].map(i => `<tr><td>${['4 days', '3 days', '2 days (starter)'][i]}</td><td class="r">${E.rice(i)} g + ${E.riceWater(i).toLocaleString('en-CA')} mL + ${D.BATCH_TXT[i].salt}</td></tr>`).join('')}</tbody></table>
      <ol class="steps" style="--c:var(--rice);margin-top:6px">${D.RICE_STEPS.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="row-flex" style="margin-top:8px"><button class="btn xs" data-a="timer" data-l="Rice natural release" data-s="600">${U.I.timer}Natural release 10:00</button></div></div>
    <div class="sec" style="margin-top:16px"><h2 class="h3">Dal</h2><table class="t" style="margin-top:6px"><tbody>${D.DAL_TABLE.map(r => `<tr><td>${r[0]}</td><td class="r">${r[1]}</td></tr>`).join('')}</tbody></table>
      <ol class="steps" style="--c:var(--m4);margin-top:6px">${D.DAL_STEPS.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="row-flex" style="margin-top:8px"><button class="btn xs" data-a="timer" data-l="Dal natural release" data-s="600">${U.I.timer}Natural release 10:00</button></div></div>
    <div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:6px">The parts system</h2><p class="tx2">${esc(D.PARTS_TXT)}</p>${partsCalc('ninja', 4)}</div>
    <div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:6px">If something goes wrong</h2>${D.NINJA_WRONG.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}</div>` });
  const partsOutHTML = (tot, dv) => {
    const part = tot > 0 ? tot / (dv * 3) : null;
    return part ? `<div class="row-flex" style="margin-top:10px;gap:16px"><div><div class="num" style="font-size:26px">${Math.round(part)} g</div><div class="xs mu">1 part (÷ ${dv * 3})</div></div><div><div class="num" style="font-size:26px">${Math.round(part * 2)} g</div><div class="xs mu">each lunch box</div></div><div><div class="num" style="font-size:26px">${Math.round(part * dv)} g</div><div class="xs mu">dinner rice box</div></div></div>`
      : '<div class="xs mu" style="margin-top:8px">Example: 1,860 g ÷ 12 = 155 g. Lunch 310 g, dinner 155 g.</div>';
  };
  const partsCalc = (key, days) => {
    const d = U.draft['parts-' + key] || {}, tot = d.tot, dv = d.days || days;
    return `<div class="note b" style="margin-top:10px" data-parts="${key}" data-defdays="${days}"><div class="row-flex wrap"><span class="b grow">Parts calculator</span>${[4, 3, 2].map(x => `<button class="chipb ${dv === x ? 'on' : ''}" data-a="partsDays" data-key="${key}" data-v="${x}">${x} days</button>`).join('')}</div>
      <div class="row-flex" style="margin-top:10px"><input class="inp" type="number" inputmode="numeric" min="0" placeholder="Total cooked rice, g" value="${tot || ''}" data-key="${key}" data-live="partsLive" aria-label="Total cooked rice in grams"><span class="unit">g</span></div>
      <div id="parts-out-${key}">${partsOutHTML(tot, dv)}</div></div>`;
  };
  U.partsCalc = partsCalc;
  U.A.partsDays = el => { const k = 'parts-' + el.dataset.key; U.draft[k] = Object.assign({}, U.draft[k], { days: +el.dataset.v }); U.refresh(); };
  U.L = U.L || {};
  U.L.partsLive = el => {
    const key = el.dataset.key, k = 'parts-' + key, box = el.closest('[data-parts]');
    const v = parseFloat(el.value), tot = (!isNaN(v) && v > 0) ? v : null;
    const defDays = box ? +box.dataset.defdays : 4;
    U.draft[k] = Object.assign({}, U.draft[k], { tot });
    const dv = U.draft[k].days || defDays;
    const out = U.$('#parts-out-' + key);
    if (out) out.innerHTML = partsOutHTML(tot, dv);
  };
  U.A.partsTot = () => {};
  U.batchTable = idx => `<table class="t">${D.BATCH.map(g => `<tbody><tr><td colspan="2" class="b" style="padding-top:12px;color:var(--tx)">${esc(g.g)}</td></tr>${g.rows.map(r => {
    let v = r[1];
    if (v === 'rice') v = `${E.rice(idx)} g`; else if (v === 'water') v = `${E.riceWater(idx).toLocaleString('en-CA')} mL`; else if (Array.isArray(v)) v = typeof v[idx] === 'number' ? `${v[idx].toLocaleString('en-CA')}${r[2] ? ' ' + r[2] : ''}` : v[idx];
    return `<tr><td>${esc(r[0])}</td><td class="r">${v}</td></tr>`;
  }).join('')}</tbody>`).join('')}</table>`;
  U.SH.batch = () => { const idx = U.draft.batchIdx || 0; return { title: 'Batch amounts and setup', body: `<div class="seg">${['4 days', '3 days', '2 days'].map((l, i) => `<button class="${idx === i ? 'on' : ''}" data-a="batchIdx" data-v="${i}">${l}</button>`).join('')}</div>
    <p class="sm mu" style="margin-top:10px">Weigh these out before you start. Spices for each dish are on its meal page; use ¾ of them for a 3-day batch and ½ for the starter.</p>${U.batchTable(idx)}
    <div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:6px">Before you press start</h2><ul class="bul">${D.PREP.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:6px">Weights to know</h2><p class="tx2">${esc(D.WEIGHTS_TO_KNOW)}</p></div>
    <div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:6px">Label every lid</h2><p class="tx2">${esc(D.LABELS)}</p></div>` }; };
  U.A.batchIdx = el => { U.draft.batchIdx = +el.dataset.v; U.refresh(); };
  U.SH.rhythm = () => ({ title: 'Your week', body: `<p class="tx2">Two cook days, on your two rest days. Each batch feeds the days until the next one, so no box is ever more than 4 days old.</p>
    <div class="sec" style="margin-top:14px"><h2 class="h3">A gym or pool day</h2><div class="tl">${D.GYM_DAY_TIMES.map(r => tlRow({ time: r[0], t: esc(r[1]) })).join('')}</div></div>
    <div class="sec" style="margin-top:14px"><h2 class="h3">A cook day</h2><div class="tl">${D.COOK_DAY_TIMES.map(r => tlRow({ time: r[0], t: esc(r[1]) })).join('')}</div></div>
    <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Starting the plan</h2><p class="tx2">${esc(D.STARTER)}</p></div>
    <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Where each meal comes from</h2><ul class="bul">${D.MEALS.map(m => `<li>Meal ${m.n}: ${esc(m.src)}.</li>`).join('')}</ul></div>
    <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Batches</h2><p class="tx2">${esc(D.BATCH_NOTE)}</p></div>` });
  function fuelCook() {
    const t = E.todayN(); let nx = 0;
    for (let n = Math.max(1, t); n <= 84; n++) if (E.kind(n) === 'R') { nx = n; break; }
    const b = nx ? E.batchFor(nx) : null;
    return `${t < 1 ? `<div class="go" style="${U.accStyle('white')}"><div class="go-body"><h3>Starter batch, 2 days</h3><p class="meta" style="margin-top:4px">${esc(D.STARTER)}</p><button class="btn pri wide" style="margin-top:12px" data-a="cookStarter">${U.I.play}Start the starter batch</button></div></div>` : ''}
      ${nx ? `<div class="go" style="${U.accStyle('white')}"><div class="go-body"><div class="xs mu">Next cook day</div><h3>Day ${nx}, ${E.fmtDate(nx, true)}: ${b.label}, ${b.days} days</h3><button class="btn pri wide" style="margin-top:12px" data-a="startSession" data-n="${nx}">${U.I.play}Open cook mode</button></div></div>` : ''}
      <div class="sec"><h2>Cook day, minute by minute</h2><p class="lead">75 minutes for a 4-day batch. Four things run at once: you, the Ninja, the stove and the air fryer. Colours show which meal each job is for.</p>${U.gantt(null)}</div>
      <div class="sec"><h2>Your 10 containers</h2>${U.boxMap()}</div>`;
  }
  U.gantt = nowMin => {
    const lanes = [['You', 'you'], ['Ninja', 'ninja'], ['Stove', 'stove'], ['Air fryer', 'fryer']];
    const dark = c => c === 'prep';
    return `<div class="gantt-wrap"><div class="gantt">${lanes.map(([l, k]) => `<div class="g-lane"><div class="ln">${l}</div><div class="g-track">${D.GANTT[k].map(b => `<div class="g-blk ${dark(b[3]) ? 'dark' : ''}" style="left:${(b[0] / 75 * 100).toFixed(2)}%;width:calc(${((b[1] - b[0]) / 75 * 100).toFixed(2)}% - 2px);--c:${U.MC[b[3]]}" title="${esc(b[2])}">${esc(b[2])}</div>`).join('')}${nowMin !== null && nowMin !== undefined ? `<div class="g-now" style="left:${Math.min(100, nowMin / 75 * 100).toFixed(2)}%"></div>` : ''}</div></div>`).join('')}
      <div class="g-axis"><div></div><div><span>0</span><span>15</span><span>30</span><span>45</span><span>60</span><span>75 min</span></div></div></div></div>
      <p class="xs mu" style="margin-top:4px">Swipe sideways to see the whole 75 minutes.</p>
      <div class="legend">${[['rice', 'Rice, both meals'], ['m2', 'Meal 2'], ['m4', 'Meal 4'], ['m1', 'Meal 1'], ['prep', 'Prep and cleaning']].map(([c, l]) => `<span><i class="dot" style="--c:${U.MC[c]}"></i>${l}</span>`).join('')}</div>`;
  };
  U.boxMap = () => `<p class="lead">Five 1,040 mL boxes on top, five 400 mL boxes below. This layout fits a full 4-day batch with nothing left over.</p>
    <div class="box-map">${D.BOXES.top.map((b, i) => `<div class="bx big ${i === 4 ? 'rice' : ''}"><b>${b[0]}</b>${esc(b[1])}<span class="cap">1,040</span></div>`).join('')}</div>
    <div class="box-map" style="margin-top:6px">${D.BOXES.bot.map((b, i) => `<div class="bx sm ${i === 4 ? 'spare' : ''}"><b>${b[0]}</b>${esc(b[1])}<span class="cap">400</span></div>`).join('')}</div>
    <p class="sm tx2" style="margin-top:10px">${esc(D.BOXES.bag)}</p><p class="sm mu" style="margin-top:6px">${esc(D.BOXES.three)} A part of rice is explained in Rice and dal in the Ninja.</p>`;
  function fuelShop() {
    const t = E.clampN(Math.max(1, E.todayN())), w = E.week(t), got = (S().shop[w] = S().shop[w] || {});
    const n = D.SHOP_WEEK.filter(r => got[r[0]]).length;
    const lowItems = D.SHOP_PANTRY.filter(r => S().low[r[0]]);
    return `<p class="lead" style="margin-top:14px">One fresh shop a week, on the hard-swim day after the swim. Pantry items only when they run low.</p>
      ${lowItems.length ? `<div class="sec"><div class="row-flex"><h2 class="grow" style="margin:0">Restock from pantry</h2><span class="tag r">${lowItems.length} low</span></div>
        <div class="list" style="margin-top:8px">${lowItems.map(r => `<div class="li" data-a="low" data-k="${r[0]}"><button class="chk" aria-label="Restocked ${esc(r[1])}" aria-pressed="false"></button><div class="grow"><div class="t">${esc(r[1])}</div><div class="s">${esc([r[2], r[3]].filter(Boolean).join('. '))}</div></div></div>`).join('')}</div></div>` : ''}
      <div class="sec"><div class="row-flex"><h2 class="grow" style="margin:0">Week ${w} list</h2><span class="num" style="font-size:20px">${n}/${D.SHOP_WEEK.length}</span></div>
        <div class="list" style="margin-top:8px">${D.SHOP_WEEK.map(r => `<div class="li" data-a="shop" data-w="${w}" data-k="${r[0]}"><button class="chk ${got[r[0]] ? 'on' : ''}" aria-label="Got ${esc(r[1])}" aria-pressed="${!!got[r[0]]}"></button><div class="grow"><div class="t" style="${got[r[0]] ? 'color:var(--mu);text-decoration:line-through' : ''}">${esc(r[1])}</div><div class="s">${esc(r[3])}</div></div><span class="num" style="font-size:17px">${esc(r[2])}</span></div>`).join('')}</div>
        ${n ? `<button class="btn xs ghost" style="margin-top:8px" data-a="shopClear" data-w="${w}">Clear ticks</button>` : ''}</div>
      <div class="sec"><h2>Pantry</h2><p class="lead">Tap anything that’s running low; it stays flagged until you tap it again.</p><div class="list" style="margin-top:8px">${D.SHOP_PANTRY.map(r => `<div class="li" data-a="low" data-k="${r[0]}"><span class="dot" style="--c:${S().low[r[0]] ? 'var(--bad)' : 'var(--s3)'};width:12px;height:12px"></span><div class="grow"><div class="t">${esc(r[1])}${S().low[r[0]] ? ' <span class="tag r" style="margin-left:4px">Low</span>' : ''}</div><div class="s">${esc([r[2], r[3]].filter(Boolean).join('. '))}</div></div></div>`).join('')}</div></div>
      <div class="sec"><h2>Already bought for Rotation B?</h2>${D.ROTATION_B.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}</div>`;
  }
  U.A.shop = el => { const w = el.dataset.w, k = el.dataset.k, s = (S().shop[w] = S().shop[w] || {}); s[k] = !s[k]; if (s[k]) U.sfx.clink(); E.save(); U.refresh(); };
  U.A.shopClear = el => { S().shop[el.dataset.w] = {}; E.save(); U.refresh(); };
  U.A.low = el => { const k = el.dataset.k; S().low[k] = !S().low[k]; if (!S().low[k]) U.sfx.clink(); E.save(); U.refresh(); };
  function fuelKitchen() {
    return `<div class="sec" style="margin-top:16px"><h2>Kit</h2><div class="list">${D.KIT.map(r => `<div class="li" style="align-items:flex-start"><div class="grow"><div class="t">${esc(r[0])}</div><div class="s">${esc(r[1])}</div>${r[2] ? `<div class="s" style="color:var(--tx2)">${esc(r[2])}</div>` : ''}</div></div>`).join('')}</div></div>
      <div class="sec"><h2>Ninja notes</h2><ul class="bul">${D.NINJA_NOTES.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="sec"><h2>Containers</h2>${U.boxMap()}</div>
      <div class="sec"><h2>Storage, reheating, safety</h2><p class="lead">Batch cooking is only safe if the cooling and reheating are right. These rules follow Health Canada’s guidance for leftovers.</p><div style="margin-top:8px">${D.STORAGE.map(r => `<div class="note ${/unsure|Rice/.test(r[0]) ? 'r' : ''}"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}</div></div>
      <div class="sec"><h2>Reheat times, from the fridge</h2><table class="t"><tbody>${D.REHEAT.map(r => `<tr><td>${esc(r[0])}</td><td class="r">${esc(r[1])}</td></tr>`).join('')}</tbody></table><p class="xs mu" style="margin-top:6px">Microwaves differ. It’s done when the centre is steaming, not just the edges.</p></div>
      <div class="sec"><h2>Freezer, if you need it</h2><ul class="bul">${D.FREEZER.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  }
  function fuelFixes() {
    return `<div class="sec" style="margin-top:16px"><h2>When something goes wrong</h2>${D.FIXES.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}</div>
      <div class="sec"><h2>Changing calories at a check-in</h2><p class="lead">Only rice changes. Cook a different amount and keep the parts system as it is.</p>
        <table class="t" style="margin-top:8px"><thead><tr><th>Check-in result</th><th class="r">4 days / 3 days</th></tr></thead><tbody>${[[0, 'Normal'], [-1, '−150 kcal (Cut Toggle)'], [1, '+150 kcal (Fuel Boost)']].map(([l, n]) => `<tr class="${S().riceLvl === l ? 'cur' : ''}"><td>${n}</td><td class="r">${D.RICE_BASE[0] + D.RICE_PER_LVL[0] * l} g / ${D.RICE_BASE[1] + D.RICE_PER_LVL[1] * l} g</td></tr>`).join('')}</tbody></table>
        <button class="btn sm" style="margin-top:10px" data-a="sheet" data-v="rice">Rice level</button></div>
      <div class="sec"><h2>Bored after Day 28? Change spices, not grams</h2>${D.BORED.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}</div>
      <div class="sec"><h2>A bigger swap, only if you need it</h2><p class="tx2">${esc(D.BIG_SWAP)}</p></div>`;
  }

  /* ================= ME ================= */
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
  U.V.progress = () => {
    const sum = E.summary(), xp = sum.xp, lv = E.level(xp), c = sum.counts, st = sum.streak, best = sum.bestStreak, prs = sum.prs, got = sum.badges;
    const ws = E.weights(), avg = ws.map(p => [p[0], E.avg7(p[0])]).filter(p => p[1] !== null);
    const waists = []; for (let n = 1; n <= 84; n++) { const x = S().log[n] && S().log[n].waist; if (typeof x === 'number') waists.push([n, x]); }
    const w0 = E.startWaist();
    const tests = Object.keys(S().swim).map(Number).sort((a, b) => a - b).filter(d => S().swim[d].pace);
    return `<div class="page">
      <h1 class="big-title">Progress</h1>
      <div class="lvl" style="margin-top:12px"><div class="row-flex"><div class="grow"><div class="xs mu">Your bar is loaded to</div><div class="bw">${lv.bar} kg</div></div><div style="text-align:right"><div class="num" style="font-size:22px">Level ${lv.i + 1}</div><div class="xs mu">of ${D.LEVELS.length}</div></div></div>
        ${U.barbell(lv.bar)}
        <div class="xpbar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div>
        <div class="row-flex xs mu" style="margin-top:6px"><span class="grow">${U.fmtK(xp)} kg of checks and PRs</span><span>${lv.next ? `${U.fmtK(lv.to - xp)} more for ${lv.next} kg` : 'Fully loaded'}</span></div></div>
      <div class="stats">
        <div class="stat"><div class="num">${st}</div><div class="lb">day streak</div></div><div class="stat"><div class="num">${best}</div><div class="lb">best streak</div></div><div class="stat"><div class="num">${c.locked}</div><div class="lb">locked-in days</div></div>
        <div class="stat"><div class="num">${c.gyms}<span class="mu" style="font-size:15px">/36</span></div><div class="lb">gym sessions</div></div><div class="stat"><div class="num">${c.swims}<span class="mu" style="font-size:15px">/24</span></div><div class="lb">swims</div></div><div class="stat"><div class="num">${c.cooks}</div><div class="lb">cook days</div></div>
        <div class="stat"><div class="num">${c.meals}</div><div class="lb">meals logged</div></div><div class="stat"><div class="num">${prs.length}</div><div class="lb">PRs</div></div><div class="stat"><div class="num">${Object.keys(got).length}<span class="mu" style="font-size:15px">/${D.BADGES.length}</span></div><div class="lb">badges</div></div></div>
      <div class="sec"><div class="row-flex"><h2 class="grow">Workouts</h2>${E.workoutLog().length > 4 ? '<button class="linkbtn" data-a="sheet" data-v="workouts">See all</button>' : ''}</div>${E.workoutLog().length ? `<div class="list">${E.workoutLog().slice(0, 4).map(U.workoutRow).join('')}</div>` : '<div class="empty">Your finished gym sessions show up here, with time, sets, volume and PRs.</div>'}</div>
      <div class="sec"><h2>Body weight</h2>${ws.length ? U.lineChart(ws, { dots: true, avg: avg.length > 1 ? avg : null, goal: D.FINISH.kg, goalLab: 'Finish 86.0', x0: 1, x1: Math.max(14, ws[ws.length - 1][0]) }) : '<div class="chart"><div class="empty">Weigh in each morning on the Today tab. The yellow line is your 7-day average.</div></div>'}</div>
      <div class="sec"><h2>Waist</h2>${waists.length ? U.lineChart(waists, { goal: w0 !== null ? w0 - 5 : undefined, goalLab: 'Finish line', col: 'var(--blue)', x0: 1, x1: Math.max(14, waists[waists.length - 1][0]) }) : '<div class="chart"><div class="empty">Measured at the navel on the first rest day of each week.</div></div>'}</div>
      <div class="sec"><h2>Check-ins</h2>${D.CHECKINS.map(n => { const r = S().checkins[n], t = E.todayN(); return `<div class="ci-row" data-a="sheet" data-v="checkin" data-arg="${n}"><div class="pl white"><span class="num">${n}</span></div><div class="grow"><div class="b">Day ${n}${n === 84 ? ', finish' : ''}</div><div class="xs mu">${r ? `${E.VERDICT[r.verdict][0]}${r.rate !== null && r.rate !== undefined ? `, ${U.f1(r.rate)} kg a week` : ''}${r.applied ? ', applied' : ''}` : n <= t ? 'Due' : E.fmtDate(n, true)}</div></div>${r ? '<span class="tag" style="color:var(--ok)">Done</span>' : ''}${U.I.chev}</div>`; }).join('')}</div>
      <div class="sec"><h2>Big lifts, estimated max</h2>${E.BIG_LIFTS.map(id => { const h = E.history(id), e0 = h.length ? E.sessionE1(h[0]) : 0, e1 = h.length ? E.sessionE1(h[h.length - 1]) : 0; return `<div class="li" data-a="sheet" data-v="ex" data-arg="${id}|${E.clampN(E.todayN())}"><div class="grow"><div class="t">${esc(D.EX[id].short)}</div><div class="s">${h.length ? `${U.f1(e0)} kg on Day ${h[0].d}, now ${U.f1(e1)} kg` : 'No sessions yet'}</div></div>${h.length > 1 && e0 > 0 ? `<span class="num" style="font-size:18px;color:${e1 >= e0 ? 'var(--ok)' : 'var(--bad)'}">${e1 >= e0 ? '+' : ''}${Math.round((e1 / e0 - 1) * 100)}%</span>` : ''}${U.I.chev}</div>`; }).join('')}<p class="xs mu" style="margin-top:6px">Estimated max in kg, tapered above 10 reps so high-rep sets don’t inflate it.</p></div>
      <div class="sec"><h2>Swim test pace</h2>${tests.length ? `<table class="t"><tbody>${tests.map(d => `<tr><td>Day ${d}</td><td>400 m ${mmss(S().swim[d].t400)}, 200 m ${mmss(S().swim[d].t200)}</td><td class="r num" style="font-size:17px">${mmss(S().swim[d].pace)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Day 2 sets your first test pace.</div>'}</div>
      <div class="sec"><h2>Badges</h2><div class="badges">${D.BADGES.map((b, i) => `<div class="bdg ${got[b.id] ? 'on' : 'off'}" data-a="sheet" data-v="badge" data-arg="${b.id}"><div class="pl ${['red', 'blue', 'yellow', 'green', 'white'][i % 5]}"><span class="num" style="font-size:${b.mark.length > 3 ? 13 : b.mark.length > 2 ? 16 : 20}px">${esc(b.mark)}</span></div>${esc(b.name)}</div>`).join('')}</div></div>
      <div class="sec"><h2>Settings</h2><div class="list">
        <div class="li"><div class="grow"><div class="t">Day 1</div><div class="s">The plan’s start date</div></div><input class="inp" style="width:160px;font-size:15px" type="date" value="${S().start}" data-in="setStart" aria-label="Day 1 start date"></div>
        <div class="li"><div class="grow"><div class="t">Weights at your gym</div><div class="s">New exercises start in this unit</div></div><div class="seg" style="width:120px" role="tablist">${['kg', 'lb'].map(u => `<button class="${S().unit === u ? 'on' : ''}" data-a="setUnit" data-v="${u}" role="tab" aria-selected="${S().unit === u}">${u}</button>`).join('')}</div></div>
        ${[['sound', 'Sounds', 'Timer alarms and the plate clink'], ['haptics', 'Vibration', 'Buzz at the end of rest and timers'], ['awake', 'Keep the screen on', 'During workouts and cook mode']].map(([k, l, s]) => `<div class="li"><div class="grow"><div class="t">${l}</div><div class="s">${s}</div></div><button class="toggle ${S()[k] ? 'on' : ''}" data-a="setFlag" data-k="${k}" role="switch" aria-checked="${!!S()[k]}" aria-label="${l}"></button></div>`).join('')}
        <div class="li" data-a="export"><div class="grow"><div class="t">Back up your data</div><div class="s">${E.backupAge(new Date()) === null ? 'Never backed up. Saves a JSON file you can restore later' : 'Last backup ' + ({ 0: 'today', 1: 'yesterday' }[E.backupAge(new Date())] || E.backupAge(new Date()) + ' days ago')}</div></div>${U.I.chev}</div>
        <div class="li" data-a="import"><div class="grow"><div class="t">Restore from a backup</div><div class="s">Replaces everything in the app</div></div>${U.I.chev}</div>
        <div class="li" data-a="resetAll"><div class="grow"><div class="t" style="color:var(--bad)">Reset all data</div><div class="s">Starts the app from scratch</div></div></div>
      </div></div>
      <div class="sec"><h2>What changed from the Gemini plan</h2><ul class="bul">${D.CHANGES.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="xs mu" style="margin-top:14px">Plates 84, version 1.5. Everything stays on your phone.</p></div>
    </div>`;
  };
  U.SH.badge = id => { const b = D.BADGES.find(x => x.id === id), d = S().badges[id], i = D.BADGES.indexOf(b); return { title: esc(b.name), body: `<div style="text-align:center;padding:10px 0 4px"><div class="pl ${['red', 'blue', 'yellow', 'green', 'white'][i % 5]}" style="width:120px;height:120px;margin:0 auto;${d ? '' : '--c:var(--s3);color:var(--mu2)'}"><span class="num" style="font-size:${b.mark.length > 3 ? 26 : 36}px">${esc(b.mark)}</span></div><p class="tx2" style="margin-top:14px;font-size:16px">${esc(b.how)}</p><p class="mu sm" style="margin-top:6px">${d ? `Earned on Day ${d}.` : 'Not earned yet.'}</p></div>` }; };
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
      const exp = typeof o.exported === 'string' && /^\d{4}-\d{2}-\d{2}/.test(o.exported) ? o.exported.slice(0, 10) : null;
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
      <div class="note ${c.verdict === 'cut' || c.verdict === 'boost' ? '' : 'g'}" style="margin-top:14px"><b style="font-size:16px">${V[0]}.</b> ${esc(V[1])}</div>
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
      <div class="row-flex" style="margin-top:14px;gap:20px"><div><div class="xs mu">Test pace per 100 m</div><div class="pace" style="font-size:38px" id="swP">${p ? mmss(p) : '–:––'}</div></div><div><div class="xs mu">Easy-swim pace</div><div class="pace" style="font-size:38px" id="swE">${p ? mmss(p + 8) : '–:––'}</div></div></div>
      <p class="xs mu" style="margin-top:6px">(400 time − 200 time) ÷ 2. Pace off the deck clock.</p>
      <div class="row-flex" style="margin-top:12px">${D.SWIM_TESTS.map(x => `<button class="chipb ${x === n ? 'on' : ''}" data-a="sheetSwap" data-v="swimtest" data-arg="${x}">Day ${x}</button>`).join('')}</div>
      <button class="btn pri wide" style="margin-top:14px" data-a="swSave" data-n="${n}" id="swB" ${p ? '' : 'disabled'}>Save test pace</button>` };
  };
  U.A.sheetSwap = el => { U.sheets[U.sheets.length - 1] = { name: el.dataset.v, arg: el.dataset.arg }; U.renderSheet(true); };
  U.L = U.L || {};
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
  U.SH.timers = () => { const ts = E.timers().slice().sort((a, b) => a.end - b.end); return { title: 'Timers', body: ts.length ? ts.map(t => `<div class="li"><div class="grow"><div class="t">${esc(t.label)}</div><div class="s">${mmss(t.dur)} timer</div></div><span class="num" style="font-size:24px" data-cd="${t.end}">${mmss(Math.max(0, (t.end - Date.now()) / 1000))}</span><button class="btn xs" data-a="stopTimer" data-id="${t.id}">${t.end <= Date.now() ? 'Clear' : 'Stop'}</button></div>`).join('') : '<div class="empty">No timers running. Recipe steps and cook mode have timer buttons.</div>' }; };
  U.SH.day1 = () => ({ title: 'Day 1, step by step', body: `<ol class="steps">${D.DAY1.map(r => `<li><b>${esc(r[0])}.</b> ${esc(r[1])}</li>`).join('')}</ol><div class="sec" style="margin-top:16px"><h2 class="h3" style="margin-bottom:6px">Finding your weights</h2><p class="tx2">${esc(D.FIND_WEIGHT)}</p><table class="t" style="margin-top:10px"><tbody>${D.START_TABLE.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="mu">${r[2]}</td></tr>`).join('')}</tbody></table></div>` });
})(window);
