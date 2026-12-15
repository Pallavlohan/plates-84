/* Plates 84 — Today: the day's checklist, Up next, the session card, alerts, and the 84-day plan view. */
(function (G) {
  'use strict';
  const D = G.PLAN, E = G.ENG, U = G.U;
  const S = () => E.S();
  const esc = U.esc, mmss = U.mmss;
  const KCOL = k => D.KINDS[k].col;
  const rcol = k => (k === 'A' ? 'a' : k === 'B' ? 'b' : k === 'SH' || k === 'SE' ? 'swim' : 'mob');
  const range = e => (e.lo === e.hi ? `${e.lo}` : `${e.lo}–${e.hi}`);
  const hm = t => { const p = t.split(':'); return +p[0] * 60 + +p[1]; };
  const sessKey = n => { const k = E.kind(n); return k === 'R' ? 'cook' : (k === 'SH' || k === 'SE') ? 'swim' : 'gym'; };
  const WD = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  /* The clock Today follows, in minutes after midnight. Checks pin it. */
  U.nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  /* ---------- the day's rows: one source for the checklist, Up next and the row sheet ---------- */
  U.dayRows = n => {
    const s = E.session(n), k = s.k, L = S().log[n] || {}, rows = [];
    const add = o => rows.push(Object.assign({ time: '', at: null, sub: '', info: '', kind: 'tick', done: false, open: null }, o));
    const at = time => ({ time, at: hm(time) });
    const any = { time: 'Any', at: null };
    const avg = E.avg7(n);
    add(Object.assign(at('04:00'), { key: 'weigh', title: 'Weigh-in', kind: 'input', done: E.done(n, 'weigh'),
      sub: avg !== null ? `7-day average ${U.f1(avg)} kg` : 'After the bathroom, before food',
      info: 'Weigh in at 04:00, after the bathroom and before food or water. The check-ins use the 7-day average, so one high morning changes nothing.' }));
    add({ key: 'ankleAM', title: 'Ankle this morning', kind: 'chips', done: typeof L.ankleAM === 'number',
      sub: '0 to 10. At 3 or more the stop rule kicks in.',
      info: 'Rate the ankle from 0 to 10 when you get up. At 3 or more the stop rule starts: no jumps or split squats for 7 days, then pass the ankle test again.' });
    const meal = (i, time, extra) => {
      const m = D.MEALS[i - 1], mm = E.mealMacros(i, n);
      add(Object.assign(at(time), { key: 'm' + i, title: `Meal ${i}: ${m.name}`, done: E.done(n, 'm' + i),
        sub: `${mm.kcal} kcal, ${mm.p} g protein. ${extra || m.src}`, info: `${mm.kcal} kcal, ${mm.p} g protein. ${m.src}.${extra ? ' ' + extra : ''}`,
        open: `data-a="sheet" data-v="meal" data-arg="${i}|${n}"` }));
    };
    meal(1, '07:15', n >= 8 ? '' : 'Chia 6 g this week.');
    if (E.isWaistDay(n)) add(Object.assign(at('08:00'), { key: 'waist', title: 'Waist at the navel', kind: 'input', done: E.done(n, 'waist'),
      sub: 'Before food, average of 3 readings', info: 'Measure at the navel before food, relaxed, three times. Log the average.' }));
    if (k === 'R') add(Object.assign(at('11:00'), { key: 'session', title: `Batch cook, ${s.batch.days} days`, kind: 'session', done: E.done(n, 'cook'),
      sub: 'About 75 minutes, then into the fridge within the hour', open: `data-a="startSession" data-n="${n}"` }));
    else { const lv = E.leaveTime(n); add(Object.assign(at(lv), { key: 'session', title: s.name, kind: 'session', done: E.done(n, sessKey(n)), sub: `Leave at ${lv}, home by 12:45`, open: `data-a="startSession" data-n="${n}"` })); }
    if (k === 'SH') add(Object.assign(at('12:45'), { key: 'shop', title: 'Weekly shop', kind: 'info', done: null,
      sub: 'One fresh shop a week, after the hard swim', info: 'One fresh shop a week, after the hard swim. Pantry only when it runs low.', open: 'data-a="goFood" data-v="shop"' }));
    meal(2, '13:00', 'Microwave 3–4 min, lemon on top.');
    if (k === 'R') add(Object.assign(at('14:00'), { key: 'steps', title: 'Walk to 8,500 steps', done: E.done(n, 'steps'), sub: 'Easy pace', info: 'An easy walk to 8,500 steps. No gym and no extra workouts on a rest day.' }));
    meal(3, '15:45', (k === 'SH' || k === 'SE') ? 'Swim day: 750 mL water with ¼ tsp salt and lemon.' : '');
    meal(4, '17:45', 'Veg into the air fryer at 17:45, eat at 18:00.');
    add(Object.assign({}, any, { key: 'supp', title: 'Supplements', done: E.done(n, 'supp'), sub: 'Creatine 5 g, B12, vitamin D, magnesium, omega-3', open: 'data-a="sheet" data-v="supp"' }));
    add(Object.assign({}, any, { key: 'mob', title: 'Mobility, 4 min', done: E.done(n, 'mob'), sub: 'Ankle rocks and a doorway chest stretch', open: `data-a="mob" data-n="${n}"` }));
    if (k !== 'R') add(Object.assign({}, any, { key: 'steps', title: '8,500 steps', done: E.done(n, 'steps'), sub: 'Walking counts', info: '8,500 steps over the day. Walking to the gym or the pool counts.' }));
    if (E.isPhotoDay(n)) add(Object.assign({}, any, { key: 'photo', title: 'Progress photos', done: E.done(n, 'photo'), sub: 'Same light, same spot, same time', info: 'Progress photos every second week: same light, same spot, same time of day.' }));
    if (E.isAnkleTestDay(n)) add(Object.assign({}, any, { key: 'ankletest', title: 'Ankle test', kind: 'info', done: E.done(n, 'ankletest'), sub: 'Five checks to unlock jumps', open: `data-a="sheet" data-v="ankle" data-arg="${n}"` }));
    if (E.isCheckin(n)) add(Object.assign({}, any, { key: 'check', title: n === 84 ? 'Finish check-in' : 'Check-in', kind: 'info', done: E.done(n, 'check'), sub: '7-day average, waist, lifts', open: `data-a="sheet" data-v="checkin" data-arg="${n}"` }));
    add(Object.assign(at('18:30'), { key: 'setup', title: 'Set up tomorrow', kind: 'info', done: null, sub: 'Wash the boxes, banana and a shake pack out', info: 'Wash today’s boxes. Put a banana and a shake pack out for the morning.' }));
    add(Object.assign(at('19:30'), { key: 'bed', title: 'In bed', done: E.done(n, 'bed'), sub: 'Up at 04:00', info: 'In bed by 19:30 for the 04:00 start. Sleep is when the training turns into muscle.' }));
    rows.forEach(r => { if (!r.info) r.info = r.sub; if (!r.open) r.open = `data-a="sheet" data-v="row" data-arg="${r.key}|${n}"`; });
    return rows;
  };

  /* What to do next, by the clock. Only rows that can be done count; chips and plain notes never do. */
  U.upNext = (n, nowMin) => {
    const can = U.dayRows(n).filter(r => r.done !== null && r.kind !== 'chips');
    const timed = can.filter(r => r.at !== null).sort((a, b) => a.at - b.at);
    let cur = -1;
    timed.forEach((r, i) => { if (r.at <= nowMin) cur = i; });
    if (cur >= 0 && !timed[cur].done) return { row: timed[cur], when: 'Now' };
    const after = timed.slice(cur + 1).find(r => !r.done);
    if (after) return { row: after, when: after.time };
    const anyRow = can.find(r => r.at === null && !r.done);
    if (anyRow) return { row: anyRow, when: 'Any time' };
    const before = timed.slice(0, Math.max(0, cur)).find(r => !r.done);
    if (before) return { row: before, when: before.time };
    return { all: true };
  };

  /* ---------- controls ---------- */
  const chkBtn = (n, k, on, label) => `<button class="chk${on ? ' on' : ''}" data-a="chk" data-k="${k}" data-n="${n}" aria-label="${on ? 'Untick' : 'Tick'} ${esc(label)}" aria-pressed="${on}"></button>`;
  U.chkBtn = chkBtn;
  const ankleChips = (n, v) => `<div class="chips">${[0, 1, 2, 3].map(x => `<button class="chipb ${v === x ? (x >= 3 ? 'on r' : 'on') : ''}" data-a="ankleAM" data-n="${n}" data-v="${x}" aria-pressed="${v === x}">${x === 3 ? '3+' : x}</button>`).join('')}</div>`;
  function control(r, n) {
    const L = S().log[n] || {};
    if (r.kind === 'input') {
      const w = r.key === 'weigh', v = w ? L.w : L.waist;
      return `<input class="inp n" type="number" inputmode="decimal" step="0.1" ${w ? 'min="40" max="200" ' : ''}placeholder="${w ? 'kg' : 'cm'}" value="${typeof v === 'number' ? v : ''}" data-in="${r.key}" data-n="${n}" aria-label="${w ? 'Weight in kg' : 'Waist in cm'}">`;
    }
    if (r.kind === 'chips') return ankleChips(n, L.ankleAM);
    if (r.kind === 'session') return chkBtn(n, sessKey(n), r.done, r.title);
    if (r.key === 'shop') return '<button class="btn xs" data-a="goFood" data-v="shop">List</button>';
    if (r.key === 'ankletest') return `<button class="btn xs" data-a="sheet" data-v="ankle" data-arg="${n}">${r.done ? (S().ankle.tests[n].pass ? 'Passed' : 'Logged') : 'Open'}</button>`;
    if (r.key === 'check') return `<button class="btn xs" data-a="sheet" data-v="checkin" data-arg="${n}">${r.done ? 'Done' : 'Open'}</button>`;
    if (r.kind === 'info') return '';
    return chkBtn(n, r.key, r.done, r.title);
  }
  const rowHTML = (r, n, nx) => {
    const cls = ['row', r.done ? 'done' : '', r.kind === 'chips' ? 'stack' : '', nx ? 'nx' : ''].filter(Boolean).join(' ');
    const main = `<div class="row-main" ${r.open} role="button" tabindex="0"><span class="row-t">${esc(r.title)}</span><span class="row-sub">${esc(r.sub)}</span></div>`;
    return `<div class="${cls}" data-k="${r.key}" data-n="${n}"${r.kind === 'tick' ? ' data-swipe="1"' : ''}><span class="row-time">${r.time}</span>${main}${control(r, n)}</div>`;
  };

  /* ---------- Today ---------- */
  U.V.today = () => {
    const t = E.todayN();
    if (U.dayN === null && t < 1) return prestart(t);
    if (U.dayN === null && t > 84) return finished();
    const n = E.clampN(U.dayN !== null ? U.dayN : t);
    return dayView(n, t);
  };

  function dayView(n, t) {
    const s = E.session(n), w = E.week(n), ph = E.phase(w), sc = E.score(n), isToday = n === t;
    const un = isToday ? U.upNext(n, U.nowMin()) : null;
    const unSession = !!(un && un.row && un.row.key === 'session');
    const tags = s.tags.map(x => `<span class="tag ${/Check|Ankle|Finish/.test(x) ? 'y' : /Day|Christmas|Boxing|Year/.test(x) ? 'r' : ''}">${esc(x)}</span>`).join('');
    const rows = U.dayRows(n), r = 26, circ = 2 * Math.PI * r;
    return `<div class="page today" style="${U.accStyle(s.col)}">
      <div class="dayhead">
        <button class="ib" data-a="dayGo" data-v="${n - 1}" aria-label="Day ${n - 1}"${n <= 1 ? ' disabled' : ''}>${U.I.left}</button>
        <div class="dh-mid"><b class="ell">${E.fmtDate(n, true)}</b><span class="ell">Week ${w} · ${ph.name}</span></div>
        <button class="ib" data-a="dayGo" data-v="${n + 1}" aria-label="Day ${n + 1}"${n >= 84 ? ' disabled' : ''}>${U.I.right}</button>
        <span class="grow"></span>
        ${isToday ? '' : '<button class="chip-today" data-a="dayGo" data-v="today">Today</button>'}
        <button class="ib" data-a="openPlan" aria-label="All 84 days">${U.I.cal}</button>
      </div>
      ${weekStrip(n, t)}
      <div class="hero">
        <div class="pl ${s.col} hero-pl"><span class="num">${n}</span></div>
        <div class="grow"><h1 class="d28">${esc(s.name)}</h1><p class="sm mu ell">${esc(s.long)}</p>${tags ? `<div class="tags">${tags}</div>` : ''}</div>
        <div class="hero-ring" role="img" aria-label="${sc.done} of ${sc.total} done"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="${r}" class="hr-bg"/><circle cx="30" cy="30" r="${r}" class="hr-fg" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - sc.pct)).toFixed(1)}" transform="rotate(-90 30 30)"/></svg><b>${sc.done}/${sc.total}</b></div>
      </div>
      ${banners(n, t)}
      ${un && !unSession ? upNextCard(n, un) : ''}
      ${sessionCard(n, isToday, unSession)}
      <div class="sec"><h2>${isToday ? 'Your day' : `Day ${n}`}</h2><div class="rows">${rows.map(x => rowHTML(x, n, !!(un && un.row && un.row.key === x.key))).join('')}</div></div>
      <p class="xs mu foot-note">Swipe a row right to tick it. Every tick loads kilograms onto your bar on Progress; a day counts as locked in at 80%.</p>
    </div>`;
  }

  function weekStrip(n, t) {
    const w = E.week(n), days = Array.from({ length: 7 }, (_, i) => (w - 1) * 7 + 1 + i);
    const lab = days.map(d => `<span${d === t ? ' class="on"' : ''}>${WD[E.dateOf(d).getDay()]}</span>`).join('');
    const btn = days.map(d => {
      const k = E.kind(d), cls = ['cp', KCOL(k), E.done(d, sessKey(d)) ? 'done' : '', d === n ? 'sel' : '', d === t ? 'today' : '', d < t ? 'past' : ''].filter(Boolean).join(' ');
      return `<button class="${cls}" data-a="dayGo" data-v="${d}" aria-label="Day ${d}, ${esc(E.session(d).name)}"${d === n ? ' aria-current="date"' : ''}><span>${d}</span></button>`;
    }).join('');
    return `<div class="wlabels" aria-hidden="true">${lab}</div><div class="wstrip">${btn}</div>`;
  }

  function upNextCard(n, un) {
    if (un.all) return `<div id="upnext" class="card upnext all"><div class="eyebrow">Up next</div><div class="un-main"><div class="grow"><b class="un-t">All done today</b><span class="un-s">Every box is ticked. Lights out at 19:30.</span></div><span class="chk on" aria-hidden="true"></span></div></div>`;
    const r = un.row, ctl = r.kind === 'info' ? `<button class="btn sm" ${r.open}>Open</button>` : control(r, n);
    return `<div id="upnext" class="card upnext" data-k="${r.key}"><div class="eyebrow">Up next · <span class="${un.when === 'Now' ? 'now' : ''}">${un.when}</span></div>
      <div class="un-main"><div class="grow" ${r.open} role="button" tabindex="0"><b class="un-t ell">${esc(r.title)}</b><span class="un-s ell">${esc(r.sub)}</span></div>${ctl}</div></div>`;
  }

  /* ---------- alerts ---------- */
  const banner = (cls, ic, html) => `<div class="banner ${cls}"><span class="ic">${ic}</span><div class="grow">${html}</div></div>`;
  function banners(n, t) {
    const out = [], s = E.session(n), w = E.week(n);
    if (n > t && t >= 1) out.push(banner('', '›', `A preview of Day ${n}. You can still log ahead if you need to.`));
    const hol = E.holiday(n);
    if (hol && (E.isGym(n) || s.k === 'SH' || s.k === 'SE')) out.push(banner('r', '!', `<b>${hol}.</b> If the gym or pool is closed, move this session ${n < 84 ? 'one day later' : 'to an open day'} and keep the A/B order.${n < 84 ? `<div class="bn-act"><button class="btn xs" data-a="moveDay" data-n="${n}">${U.I.swap}Move to Day ${n + 1}</button></div>` : ''}`));
    if (n === t && E.backupDue(n, new Date())) out.push(banner('y', '↓', `<b>${S().lastBackup ? 'Time for a backup.' : 'No backup yet.'}</b> Your data lives only on this phone. <button class="link" data-a="export">Back up now</button>`));
    if (n === 1) out.push(banner('y', '1', `<b>Day 1 runs about 70 minutes</b> while you find your weights. <button class="link" data-a="sheet" data-v="day1">Day 1, step by step</button>`));
    if (n === 8) out.push(banner('', '+', 'Chia in the shake goes from 6 g to 12 g from today, about 2,630 kcal a day.'));
    if (w === 6 && E.isGym(n)) out.push(banner('g', '6', '<b>Easy week.</b> Same weights, 2 sets of exercises 1–4, 1 set of the rest, stop 4 reps short.'));
    if (E.isGym(n) && E.week(n) >= 5 && E.leaveTime(n) === '10:45') out.push(banner('', '›', 'Power block today: leave at <b>10:45</b>, 15 minutes earlier.'));
    if (E.ankleHold(n)) out.push(banner('r', '!', `<b>Ankle hold, day ${n - S().ankle.holdFrom + 1} of 7.</b> No jumps or split squats. Leg press with feet higher, leg curl and calf holds. Then pass the ankle test again. <button class="link" data-a="sheet" data-v="ankle" data-arg="${n}">Ankle test</button>`));
    if (E.shoulderHold(n)) out.push(banner('r', '!', '<b>Shoulder hold.</b> No freestyle or incline pressing for 7 days. Keep rows, face pulls, backstroke and kick.'));
    if (E.easyActive(n)) out.push(banner('y', '½', '<b>Easy days.</b> Half the sets, same weights, for 5 days.'));
    if (S().busy[w]) out.push(banner('y', 'B', '<b>Busy week mode.</b> A and B only, 45 min each (last set of each small lift dropped), plus one 40-min easy swim.'));
    if (n > 1 && E.jogDay(n - 1)) {
      const jd = n - 1, v = S().ankle.jog[jd];
      out.push(banner('y', 'J', `<b>Yesterday’s easy jog:</b> ankle pain this morning, 0 to 10? Sprints in weeks 8–10 need both jogs at 1 or less.<div class="chips bn-act">${[0, 1, 2, 3, 4, 5].map(x => `<button class="chipb ${v === x ? 'on y' : ''}" data-a="jog" data-d="${jd}" data-v="${x}">${x === 5 ? '5+' : x}</button>`).join('')}</div>`));
    }
    if (n === t && n > 1 && E.isGym(n - 1) && !E.done(n - 1, 'gym') && !E.isGym(n) && !E.isTestDay(n - 1)) out.push(banner('y', '?', `Yesterday’s ${E.session(n - 1).name} isn’t logged. Missed it? Do it today and keep the A/B order.<div class="bn-act"><button class="btn xs" data-a="swapDays" data-a1="${n - 1}" data-a2="${n}">${U.I.swap}Move it to today</button></div>`));
    if (E.isGym(n) && E.runDown(n)) out.push(banner('y', '↓', `<b>Three lifts going backwards two sessions in a row.</b> If your watch’s 7-day HRV is low or unbalanced, take 5 easy days: half the sets, same weights.<div class="bn-act"><button class="btn xs" data-a="flag" data-f="easy" data-n="${n}">Start 5 easy days</button></div>`));
    if (E.isCheckin(n) && !S().checkins[n]) out.push(banner('y', '✓', `<b>${n === 84 ? 'Finish check-in' : 'Check-in'} today.</b> Uses your 7-day weight average and waist. <button class="link" data-a="sheet" data-v="checkin" data-arg="${n}">Open check-in</button>`));
    if (E.isAnkleTestDay(n) && !S().ankle.tests[n]) out.push(banner('y', 'A', `<b>Ankle test today.</b> Pass all five to unlock jumps. <button class="link" data-a="sheet" data-v="ankle" data-arg="${n}">Open ankle test</button>`));
    return out.join('');
  }

  /* ---------- the session card ---------- */
  const fmtSlotEx = e => {
    if (e.mode === 'skip') return `<s class="mu">${esc(e.ex.short)}</s> <span class="mu">(shoulder hold)</span>`;
    if (e.mode === 'hold') return `${esc(e.ex.short)} <span class="mu">3 × 30 s hold</span>`;
    return `${esc(e.ex.short)} <span class="mu">${e.sets} × ${range(e)}</span>`;
  };
  const fmtSlotLine = U.fmtSlotLine = it => {
    const same = it.exs.length > 1 && it.exs.every(e => e.mode === 'lift' && e.sets === it.exs[0].sets && e.lo === it.exs[0].lo && e.hi === it.exs[0].hi);
    if (same) return `${it.exs.map(e => esc(e.ex.short)).join(' + ')} <span class="mu">${it.exs[0].sets} × ${range(it.exs[0])}</span>`;
    return it.exs.map(fmtSlotEx).join(' + ');
  };
  const li = (b, html) => `<li><b>${b}</b><span>${html}</span></li>`;
  const card = (o) => `<div class="card scard">
      <div class="sc-top">${o.fig ? `<div class="sc-fig">${o.fig}</div>` : ''}<div class="grow"><div class="eyebrow">${o.eyebrow}${o.done ? ' · <span class="ok">Done</span>' : ''}</div><h3 class="sc-name">${o.name}</h3><div class="sc-meta">${o.meta}</div></div></div>
      ${o.list ? `<ul class="sc-list">${o.list}</ul>` : ''}
      ${o.btn}
    </div>`;
  function sessionCard(n, isToday, unSession) {
    const s = E.session(n), k = s.k, w = E.week(n), L = S().log[n] || {};
    const eyebrow = unSession ? 'Up next' : isToday ? 'Today’s session' : `Day ${n} session`;
    const go = (label) => `<button class="btn pri wide" data-a="startSession" data-n="${n}">${U.I.play}${label}</button>`;
    if (s.test) {
      const done = L.gym && L.gym.done;
      return card({ eyebrow, done, fig: U.rig('vjump', 'power', '', 30), name: 'Test day', meta: 'Rested, 48 hours after heavy leg work',
        list: D.TEST_DAY.map((x, i) => li(i + 1, esc(x.what))).join(''), btn: go(done ? 'Review test day' : 'Open test day') });
    }
    if (k === 'A' || k === 'B') {
      const wo = E.workout(n), first = wo.power.length ? D.POWER_MOVES[wo.power[0].id].rig : wo.items[0].exs[0].ex.rig;
      const done = L.gym && L.gym.done;
      const logged = wo.items.reduce((a, it) => a + it.exs.filter(e => (S().hist[e.id] || []).some(h => h.d === n)).length, 0);
      const mins = n === 1 ? 'about 70 min' : wo.deload ? 'about 45 min' : (wo.power.length && w >= 5) || w >= 8 ? '65–70 min' : '55–60 min';
      const pw = wo.power.length ? li('P', `${wo.power.map(p => `${esc(D.POWER_MOVES[p.id].name)} ${p.sets}`).join(', ')}${wo.power[0].locked ? ' <span class="mu">(jumps locked)</span>' : ''}`) : '';
      const list = li('W', 'Warm-up, 7 min') + pw + wo.items.map(it => li(it.n, fmtSlotLine(it))).join('') + (wo.jog ? li('J', 'Then a 15-min easy treadmill jog') : '');
      return card({ eyebrow, done, fig: U.rig(first, wo.power.length ? 'power' : rcol(k), '', 30), name: esc(s.name),
        meta: `${wo.items.length} exercises · ${mins} · leave ${E.leaveTime(n)}`, list, btn: go(done ? 'Review session' : logged ? `Continue ${s.name}` : `Start ${s.name}`) });
    }
    if (k === 'SH' || k === 'SE') {
      const sp = E.swimPlan(n), done = L.swim && L.swim.done;
      const list = s.swimTest ? D.SWIM.test.map((x, i) => li(i + 1, esc(x))).join('') :
        sp.parts.map(p => li(p.m, `${esc(p.what)}${p.target ? ` <span class="pace-t">${mmss(p.target)}/100 m</span>` : ''} <span class="mu">${esc(p.note)}</span>`)).join('');
      return card({ eyebrow, done, fig: U.rig('swim', 'swim', '', 30), name: esc(s.swimTest ? 'Swim test' : sp.name),
        meta: `${sp.time} · ${s.swimTest ? 'sets your test pace' : sp.dist} · effort ${sp.effort}/10${sp.pace ? ` · test pace ${mmss(sp.pace)}` : ''}`,
        list, btn: go(done ? 'Review swim' : s.swimTest ? 'Open swim test' : 'Open swim') });
    }
    const b = s.batch, done = L.cook && L.cook.done, i = b.idx;
    return card({ eyebrow, done, name: `Cook ${esc(b.label.toLowerCase())}, ${b.days} days`, meta: `About ${b.days === 4 ? 75 : b.days === 3 ? 65 : 60} min · start at 11:00 so lunch comes out of the fresh batch`,
      list: li('R', `Rice ${E.rice(i)} g dry, water ${E.riceWater(i)} mL`) + li('2', `Soya ${D.BATCH[1].rows[0][1][i]} g, veg ${D.BATCH[1].rows[4][1][i]} g`) + li('4', `Tofu ${D.BATCH[2].rows[0][1][i]} g, paneer ${D.BATCH[2].rows[1][1][i]} g, lentils ${D.BATCH[2].rows[4][1][i]} g`) + li('1', `${b.days} shake packs`),
      btn: go(done ? 'Review cook day' : 'Start cook mode') });
  }

  /* ---------- before Day 1 and after Day 84 ---------- */
  function prestart(t) {
    const days = 1 - t, b2 = 2, S0 = S(), wo = E.workout(1);
    const starterDone = S0.log[0] && S0.log[0].cook && S0.log[0].cook.done;
    return `<div class="page today">
      <div class="hero"><div class="pl white hero-pl"><span class="num">${days}</span></div>
        <div class="grow"><div class="eyebrow">${E.fmtDate(1, true)}</div><h1 class="d28">${days === 1 ? 'Day 1 is tomorrow' : `Day 1 in ${days} days`}</h1><p class="sm mu">Gym A first, then the plan runs 84 days to ${E.fmtDate(84)}.</p></div></div>
      ${card({ eyebrow: days === 1 ? 'Tonight' : 'The night before Day 1', name: 'The 2-day starter batch', meta: esc(D.STARTER),
        list: li('R', `Rice ${E.rice(b2)} g dry, water ${E.riceWater(b2)} mL`) + li('2', 'Soya 100 g, onion 120 g, tomato 100 g, veg 300 g') + li('4', 'Tofu 180 g, paneer 130 g, lentils 70 g, veg bag 300 g') + li('1', '2 shake packs'),
        btn: `<button class="btn pri wide" data-a="cookStarter">${U.I.play}${starterDone ? 'Starter batch done' : 'Start the starter batch'}</button>` })}
      ${card({ eyebrow: 'Day 1', fig: U.rig('legpress', 'a', '', 30), name: 'Gym A', meta: 'About 70 minutes while you find your weights · leave 11:00',
        list: wo.items.map(it => li(it.n, fmtSlotLine(it))).join(''),
        btn: `<div class="row-flex"><button class="btn grow" data-a="sheet" data-v="day1">Step by step</button><button class="btn grow" data-a="dayGo" data-v="1">Preview Day 1</button></div>` })}
      <div class="sec"><h2>Starting numbers</h2><p class="lead">Optional. The finish line is your waist 5 cm under this, or a 7-day average of 86.0 kg.</p>
        <div class="row-flex start-in"><label class="grow"><span class="xs mu">Body weight, kg</span><input class="inp" type="number" inputmode="decimal" step="0.1" value="${S0.base.weight || ''}" data-in="base" data-k="weight" aria-label="Starting body weight in kg"></label><label class="grow"><span class="xs mu">Waist at the navel, cm</span><input class="inp" type="number" inputmode="decimal" step="0.1" value="${S0.base.waist || ''}" data-in="base" data-k="waist" aria-label="Starting waist in cm"></label></div></div>
      <div class="sec"><h2>Shop for week 1</h2><p class="lead">One fresh shop a week. The list is on the Food tab.</p><button class="btn sec-btn" data-a="goFood" data-v="shop">Open the shopping list</button></div>
    </div>`;
  }

  function finished() {
    const c = E.counts(), ci = E.checkin(84), lv = E.level(E.xp());
    return `<div class="page today">
      <div class="hero"><div class="pl yellow hero-pl"><span class="num">84</span></div><div class="grow"><h1 class="d28">84 days, done</h1><p class="sm mu">${c.gyms} gym sessions, ${c.swims} swims, ${c.cooks} cook days, ${c.meals} meals logged. The bar is at ${lv.bar} kg.</p></div></div>
      <div class="sec"><h2>The finish line</h2><div class="note"><b>${E.VERDICT.finish[0]}.</b> ${E.VERDICT.finish[1]}</div>
      <dl class="kv sec-kv"><dt>7-day average</dt><dd>${ci.now !== null ? U.f1(ci.now) + ' kg' : '–'}</dd><dt>Waist</dt><dd>${ci.wNow !== null ? U.f1(ci.wNow) + ' cm' : '–'}${ci.w0 !== null ? ` (started ${U.f1(ci.w0)})` : ''}</dd></dl></div>
      <div class="sec"><button class="btn wide" data-a="dayGo" data-v="84">Open Day 84</button></div></div>`;
  }

  /* ---------- the row sheet: time, title, the full note and the row's control ---------- */
  U.SH.row = arg => {
    const p = String(arg).split('|'), key = p[0], n = +p[1], r = U.dayRows(n).find(x => x.key === key);
    if (!r) return { title: 'Not on this day', body: '<p class="empty">This item is not on this day.</p>' };
    let ctl = control(r, n);
    if (r.kind === 'tick') ctl = `<button class="btn ${r.done ? '' : 'pri '}wide" data-a="chk" data-k="${r.key}" data-n="${n}">${r.done ? 'Ticked. Untick' : 'Tick it off'}</button>`;
    return { title: esc(r.title), body: `<div class="eyebrow">${r.time === 'Any' ? 'Any time' : r.time || 'This morning'} · Day ${n}</div>
      <p class="tx2 rs-info">${esc(r.info)}</p>${ctl ? `<div class="rs-ctl">${ctl}</div>` : ''}` };
  };

  /* ---------- actions ---------- */
  U.A.dayGo = el => {
    const v = el.dataset.v;
    U.dayN = v === 'today' || +v === E.todayN() ? null : E.clampN(+v);
    U.tab = 'today'; U.render();
  };
  U.A.chk = el => {
    const n = +el.dataset.n, k = el.dataset.k;
    if (k === 'gym' || k === 'swim' || k === 'cook' || k === 'session') { U.A.startSession({ dataset: { n } }); return; }
    if (!(n >= 1 && n <= 84)) return;
    const before = E.done(n, k), on = E.toggle(n, k);
    if (on) { U.sfx.clink(); U.buzz(12); }
    U.refresh();
    if (on) U.$$(`#main .chk[data-k="${k}"][data-n="${n}"]`).forEach(b => b.classList.add('pop'));
    const it = E.items(n).find(i => i.key === k);
    U.snack(`${it ? it.label : 'Item'} ${on ? 'ticked' : 'unticked'}`, { action: 'Undo', run: () => { E.toggle(n, k, before); U.refresh(); } });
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
  U.A.back = () => G.appBack();
  U.A.cookStarter = () => U.openOv('cook', { n: 0, idx: 2 });

  /* Up next follows the clock: re-render Today when it changes, never under a focused input. */
  let lastUp = '';
  const upSig = () => { const t = E.todayN(); if (t < 1 || t > 84) return ''; const u = U.upNext(t, U.nowMin()); return u.all ? 'all' : u.row.key + u.when; };
  setInterval(() => {
    if (document.hidden || U.tab !== 'today' || U.dayN !== null || U.ov || U.sheets.length) return;
    const a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    const sig = upSig();
    if (lastUp && sig !== lastUp) U.render(true);
    lastUp = sig;
  }, 30000);

  /* ---------- the plan: all 84 days ---------- */
  U.V.plan = () => {
    const t = E.todayN(), cw = E.week(E.clampN(U.dayN !== null ? U.dayN : t));
    let cal = '';
    D.PHASES.forEach(ph => {
      cal += `<div class="phase-lab">${ph.name}, week${ph.from === ph.to ? '' : 's'} ${ph.from}${ph.from === ph.to ? '' : '–' + ph.to}. <span class="mu">${esc(ph.line)}</span></div>`;
      for (let w = ph.from; w <= ph.to; w++) {
        let row = `<div class="cal-wk ${w === cw ? 'cur' : ''}"><div class="wl">W${w}</div>`;
        for (let n = (w - 1) * 7 + 1; n <= w * 7; n++) {
          const k = E.kind(n), s = E.session(n);
          const cls = [KCOL(k), n < t ? 'past' : '', E.done(n, sessKey(n)) ? 'done' : '', n === t ? 'today' : '', E.isCheckin(n) ? 'ci' : '', S().swaps[n] !== undefined ? 'moved' : ''].join(' ');
          row += `<button class="cp ${cls}" data-a="sheet" data-v="day" data-arg="${n}" aria-label="Day ${n}, ${esc(s.name)}"><span>${n}</span></button>`;
        }
        cal += row + '</div>';
      }
    });
    const legend = ['A', 'B', 'SH', 'SE', 'R'].map(k => `<span><i class="dot" style="--c:${U.ACC[KCOL(k)]}"></i>${D.KINDS[k].name}</span>`).join('') + '<span><i class="dot ci-dot"></i>Check-in</span>';
    const W = Math.min(12, Math.max(1, cw)), d1 = E.dateOf(1), d84 = E.dateOf(84);
    return `<div class="page">
      <div class="top"><button class="ib" data-a="back" aria-label="Back to Today">${U.I.back}</button><h1>84 days</h1>${t >= 1 && t <= 84 ? `<div class="plan-now"><b class="num">${t}</b><span class="xs mu">of 84</span></div>` : ''}</div>
      <p class="sm mu">${E.fmtDate(1)}, ${d1.getFullYear()} to ${E.fmtDate(84)}, ${d84.getFullYear()}. Each plate is one day; its colour is the session.</p>
      <div class="legend">${legend}</div>
      <div class="cal">${cal}</div>
      <p class="xs mu">Tap a plate to see the day or move its session. A green dot means the session is logged.</p>
      <div class="sec"><h2>Week ${W}: ${E.phase(W).name}</h2>${weekKV(W)}</div>
    </div>`;
  };
  function weekKV(w) {
    const W = D.WEEKS[w];
    return `<dl class="kv"><dt>Reps left</dt><dd>${esc(W.rir)}</dd><dt>Big lifts</dt><dd>${esc(W.big)}</dd><dt>Gym B no. 4</dt><dd>${esc(W.squat)}</dd><dt>Power block</dt><dd>${esc(W.power)}</dd><dt>Also</dt><dd>${esc(W.also)}</dd></dl>`;
  }
  U.weekKV = weekKV;
  U.SH.week = w => ({ title: `Week ${w}, Days ${(w - 1) * 7 + 1}–${w * 7}`, body: `<p class="lead sh-lead">${E.phase(+w).name}: ${esc(E.phase(+w).line)}</p>${weekKV(+w)}` });
  U.SH.day = arg => {
    const n = +arg, s = E.session(n), k = s.k, w = E.week(n), sc = E.score(n), moved = S().swaps[n] !== undefined;
    let det = '';
    if (s.test) det = `<ul class="bul">${D.TEST_DAY.map(x => `<li>${esc(x.what)}</li>`).join('')}</ul>`;
    else if (k === 'A' || k === 'B') { const wo = E.workout(n); det = `<ul class="bul">${wo.power.length ? `<li>Power: ${wo.power.map(p => `${esc(D.POWER_MOVES[p.id].name)} ${p.sets}`).join(', ')}</li>` : ''}${wo.items.map(it => `<li>${it.n}. ${fmtSlotLine(it)}</li>`).join('')}${wo.jog ? '<li>15-min easy treadmill jog after</li>' : ''}</ul>`; }
    else if (k === 'SH' || k === 'SE') { const sp = E.swimPlan(n); det = `<ul class="bul">${(s.swimTest ? D.SWIM.test : sp.parts.map(p => `${p.what}${p.target ? ` at ${mmss(p.target)}/100 m` : ''}`)).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; }
    else det = `<p class="tx2">Cook ${s.batch.label.toLowerCase()}, ${s.batch.days} days (${s.batch.feeds}). Walk to 8,500 steps. No gym, no extra workouts.</p>`;
    return { title: `Day ${n}: ${esc(s.name)}`, style: U.accStyle(s.col), body: `
      <div class="row-flex"><div class="pl ${s.col} day-pl"><span class="num">${n}</span></div><div class="grow"><div class="b">${E.fmtDate(n, true)}</div><div class="mu sm">Week ${w}, ${E.phase(w).name}. ${sc.done} of ${sc.total} done.</div>${s.tags.length ? `<div class="tags">${s.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}</div></div>
      <div class="day-det">${det}</div>
      ${moved ? `<div class="banner y"><span class="ic">↔</span><div>This day’s session was moved here from Day ${S().swaps[n]}.</div></div>` : ''}
      <div class="row-flex wrap day-act"><button class="btn pri grow" data-a="openDay" data-n="${n}">Open Day ${n}</button>
      ${n < 84 ? `<button class="btn grow" data-a="moveDay" data-n="${n}">${U.I.swap}Swap with Day ${n + 1}</button>` : ''}
      ${moved ? `<button class="btn ghost grow" data-a="undoMove" data-n="${n}">Undo move</button>` : ''}</div>
      <p class="xs mu day-tip">Missed a gym day? Do it on the next free day and keep the A/B order. Never two gym days in a row.</p>` };
  };
  U.A.openDay = el => {
    const n = +el.dataset.n;
    U.dayN = n === E.todayN() ? null : n; U.tab = 'today'; U.sheets.length = 0; U.sheetOverOv = false;
    document.body.classList.remove('sh-over');
    if (G.Rig && G.Rig.unmountAll) G.Rig.unmountAll(U.$('#sheet-root'));
    U.$('#sheet-root').innerHTML = ''; U.render();
  };
})(window);
