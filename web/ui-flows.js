/* Plates 84 — full-screen flows: onboarding, workout player, swim, cook mode, mobility, test day. */
(function (G) {
  'use strict';
  const D = G.PLAN, E = G.ENG, U = G.U;
  const S = () => E.S();
  const esc = U.esc, fw = U.fw, mmss = U.mmss;
  const range = e => (e.lo === e.hi ? `${e.lo}` : `${e.lo}–${e.hi}`);
  U.L = U.L || {};

  U.A.startSession = el => {
    const n = +el.dataset.n, k = E.kind(n);
    if (!k) return;
    if (E.isTestDay(n)) U.openOv('test', { n });
    else if (k === 'A' || k === 'B') U.openOv('gym', { n });
    else if (k === 'SH' || k === 'SE') U.openOv('swim', { n });
    else U.openOv('cook', { n });
  };
  U.A.mob = el => U.openOv('mob', { n: +el.dataset.n });

  /* ================= ONBOARDING ================= */
  U.OV.onboard = {
    render(o) {
      const st = o.st; st.start = st.start || S().start || D.START; st.unit = st.unit || S().unit;
      const cols = ['red', 'blue', 'yellow', 'green', 'white'];
      return {
        head: `<div class="ttl"><b>Plates 84</b><span>Set up, once</span></div>`,
        body: `<div class="onb"><div class="plates-row">${cols.map((c, i) => `<div class="pl ${c}"><span class="num" style="font-size:18px">${['A', 'B', 'H', 'E', 'R'][i]}</span></div>`).join('')}</div>
          <h1>84 days, one plate at a time</h1>
          <p class="lead">Your training plan and Kitchen Playbook in one place: today’s session with animated how-tos, every set logged with the right weight, swim paces, cook mode with timers, check-ins, and a bar that loads up as you go.</p>
          <label for="ob-start">Day 1 of the plan</label><input id="ob-start" class="inp" type="date" value="${st.start}" data-live="obStart">
          <label>Your gym’s weights are in</label><div class="seg" role="tablist">${['kg', 'lb'].map(u => `<button class="${st.unit === u ? 'on' : ''}" data-a="obUnit" data-v="${u}" role="tab" aria-selected="${st.unit === u}">${u === 'kg' ? 'Kilograms' : 'Pounds'}</button>`).join('')}</div>
          <p class="xs mu" style="margin-top:6px">Most GTA gyms use pounds. You can change this per exercise while logging.</p>
          <div class="row-flex" style="gap:12px"><div class="grow"><label for="ob-w">Body weight, kg (optional)</label><input id="ob-w" class="inp" type="number" inputmode="decimal" step="0.1" value="${st.w || ''}" data-live="obW"></div>
          <div class="grow"><label for="ob-waist">Waist at the navel, cm</label><input id="ob-waist" class="inp" type="number" inputmode="decimal" step="0.1" value="${st.waist || ''}" data-live="obWaist"></div></div>
          <p class="xs mu" style="margin-top:8px">Finish line: waist 5 cm under this, or a 7-day average at 86.0 kg, whichever comes first.</p></div>`,
        foot: `<button class="btn pri wide" style="--acc:var(--yellow);--acc-tx:#0B111B" data-a="obGo">Start the plan</button>`,
      };
    },
    back() { return true; },
  };
  U.L.obStart = el => { U.ov.st.start = el.value; };
  U.L.obW = el => { U.ov.st.w = parseFloat(el.value) || null; };
  U.L.obWaist = el => { U.ov.st.waist = parseFloat(el.value) || null; };
  U.A.obUnit = el => { U.ov.st.unit = el.dataset.v; U.renderOv(true); };
  U.A.obGo = () => {
    const st = U.ov.st, s = S();
    if (/^\d{4}-\d{2}-\d{2}$/.test(st.start || '')) s.start = st.start;
    s.unit = st.unit || 'kg';
    if (st.w) { s.base.weight = st.w; const t = E.todayN(); if (t >= 1 && t <= 84) E.day(t).w = st.w; }
    if (st.waist) s.base.waist = st.waist;
    s.onboarded = true; E.saveNow();
    U.sfx.done(); U.closeOv(); U.confetti();
  };

  /* ================= GYM PLAYER ================= */
  const recOf = (id, n) => (S().hist[id] || []).find(h => h.d === n);
  const setsOf = (id, n) => { const r = recOf(id, n); return r ? r.sets : []; };
  function steps(wo) {
    const s = [{ type: 'warm' }];
    if (wo.power.length) s.push({ type: 'power' });
    wo.items.forEach((it, i) => s.push({ type: 'ex', i }));
    if (wo.jog) s.push({ type: 'jog' });
    s.push({ type: 'done' });
    return s;
  }
  function order(it) { const o = []; const max = Math.max.apply(null, it.exs.map(e => e.sets)); for (let i = 0; i < max; i++) it.exs.forEach(e => { if (i < e.sets && e.mode === 'lift') o.push({ e, i }); }); return o; }
  function nextSet(it, n) { return order(it).find(x => setsOf(x.e.id, n).length <= x.i) || null; }
  function draft(e, i, n) {
    const k = `${n}:${e.id}:${i}`, st = U.ov.st;
    st.d = st.d || {};
    if (!st.d[k]) {
      const done = setsOf(e.id, n), prevRec = E.history(e.id, n).slice(-1)[0];
      const lastHere = done[done.length - 1];
      const lastU = (recOf(e.id, n) || {}).u || e.sug.u;
      const reps = prevRec && prevRec.sets[i] ? prevRec.sets[i].r : Math.round((e.lo + e.hi) / 2);
      st.d[k] = { w: lastHere ? lastHere.w : e.sug.w, r: lastHere ? lastHere.r : Math.min(e.hi, Math.max(e.lo, reps)), rir: e.rir, ank: lastHere ? (lastHere.ank || 0) : (st.ank || 0), u: lastU };
    }
    return st.d[k];
  }
  const hasGymActivity = (n, wo, L) => {
    if (L.gym && L.gym.done) return true;
    if (L.jog) return true;
    if (L.power && Object.values(L.power).some(v => v > 0)) return true;
    if (L.holds && Object.values(L.holds).some(v => v > 0)) return true;
    return wo.items.some(it => it.exs.some(e => setsOf(e.id, n).length > 0));
  };
  const touchGymStart = n => {
    const L = E.day(n); L.gym = L.gym || {};
    if (!L.gym.start) { L.gym.start = Date.now(); E.save(); U.syncTicker(); }
  };
  U.OV.gym = {
    awake: true,
    render(o) {
      const n = o.arg.n, wo = E.workout(n), st = o.st, L = E.day(n), s = E.session(n);
      L.gym = L.gym || {};
      // Clean up a stale start timestamp left over from an earlier peek when nothing was logged.
      if (L.gym.start && !hasGymActivity(n, wo, L) && Date.now() - L.gym.start > 4 * 3600000) { delete L.gym.start; E.save(); }
      st.steps = steps(wo);
      if (st.i === undefined) st.i = (!L.gym.done && L.gym.start && L.gym.step) || 0;
      st.i = Math.min(st.i, st.steps.length - 1);
      if (L.gym.start && !L.gym.done && L.gym.step !== st.i) { L.gym.step = st.i; E.save(); }
      const step = st.steps[st.i], col = s.col;
      const dots = st.steps.map((x, j) => `<i class="${j < st.i ? 'on' : j === st.i ? 'cur' : ''}"></i>`).join('');
      let body = '';
      if (step.type === 'warm') body = warmPage(n, wo, st);
      else if (step.type === 'power') body = powerPage(n, wo, st);
      else if (step.type === 'ex') body = exPage(n, wo, wo.items[step.i], st);
      else if (step.type === 'jog') body = jogPage(n);
      else body = donePage(n, wo, L);
      const last = st.i === st.steps.length - 1;
      const nextLab = st.steps[st.i + 1] ? (st.steps[st.i + 1].type === 'ex' ? `Next: ${wo.items[st.steps[st.i + 1].i].exs.map(e => e.ex.short).join(' + ')}` : st.steps[st.i + 1].type === 'done' ? 'Finish' : st.steps[st.i + 1].type === 'power' ? 'Next: power block' : 'Next: easy jog') : '';
      const sub = L.gym.start ? `<span data-el="${L.gym.start}">${mmss(Math.max(0, (Date.now() - L.gym.start) / 1000))}</span> elapsed${L.gym.done ? ', saved' : ''}` : (L.gym.done ? 'Saved' : 'Clock starts on first check or set');
      return {
        style: U.accStyle(col),
        head: U.ovHead(`${s.name}, Day ${n}`, sub, `<span class="num" style="font-size:20px">${st.i + 1}<span class="mu" style="font-size:14px">/${st.steps.length}</span></span>`),
        body: `<div class="pdots">${dots}</div>${body}<div style="height:24px"></div>`,
        foot: last ? '' : `${st.i > 0 ? `<button class="btn" data-a="gStep" data-d="-1" aria-label="Previous">${U.I.left}</button>` : ''}<button class="btn pri grow" data-a="gStep" data-d="1">${esc(nextLab)}${U.I.right}</button>`,
        extra: restHTML(),
      };
    },
    tick(o, now) {
      const r = E.getRestTimer(now); if (!r) return;
      const left = (r.end - now) / 1000, el = U.$('#restT'), ring = U.$('#restRing'), box = U.$('.rest');
      if (!el) return;
      el.textContent = left > 0 ? mmss(Math.ceil(left)) : 'Go';
      ring.setAttribute('stroke-dashoffset', (326.7 * (1 - Math.max(0, left) / r.dur)).toFixed(1));
      const bar = U.$('#restBar'); if (bar) bar.style.width = (100 * Math.max(0, left) / r.dur).toFixed(1) + '%';
      if (left <= 0) { box.classList.add('over'); const go = U.$('#restGo'); if (go) go.textContent = 'Go'; }
      if (r.fired && now - (r.firedAt || r.end) >= 45000) { E.clearRestTimer(); U.renderOv(true); }
    },
    back(o) { if (E.getRestTimer()) { E.clearRestTimer(); U.renderOv(true); return true; } if (o.st.edit) { o.st.edit = null; U.renderOv(true); return true; } if (o.st.i > 0) { o.st.i--; o.resetScroll = true; U.renderOv(true); return true; } return false; },
  };
  function restHTML() {
    const r = E.getRestTimer();
    if (!r) return '<div class="rest"></div>';
    const left = Math.max(0, (r.end - Date.now()) / 1000);
    const mini = U.restMini !== false;
    return `<div class="rest in ${left <= 0 ? 'over' : ''} ${mini ? 'mini' : ''}" role="timer"><div class="rest-bar"><i id="restBar" style="width:${(100 * Math.max(0, left) / r.dur).toFixed(1)}%"></i></div><div class="row-flex"><b class="grow">Rest</b><span class="xs mu">${mmss(r.dur)} planned</span><button class="btn xs ghost" data-a="restMini" aria-label="${mini ? 'Expand' : 'Shrink'} rest timer">${mini ? 'Expand' : 'Shrink'}</button></div>
      <div class="rest-ring"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" id="restRing" cx="60" cy="60" r="52" stroke-dasharray="326.7" stroke-dashoffset="${(326.7 * (1 - left / r.dur)).toFixed(1)}"/></svg><div class="t" id="restT">${left > 0 ? mmss(Math.ceil(left)) : 'Go'}</div></div>
      <div class="nx">${esc(r.next || '')}</div>
      <div class="ctl"><button class="btn" data-a="restAdj" data-d="-15">−15 s</button><button class="btn" data-a="restAdj" data-d="15">+15 s</button><button class="btn pri" id="restGo" data-a="restSkip">${left > 0 ? 'Skip' : 'Go'}</button></div></div>`;
  }
  U.A.gStep = el => { const st = U.ov.st; st.i = Math.max(0, Math.min(st.steps.length - 1, st.i + +el.dataset.d)); E.clearRestTimer(); st.edit = null; U.ov.resetScroll = true; U.renderOv(true); };
  U.A.gGo = el => { const st = U.ov.st; st.i = +el.dataset.i; E.clearRestTimer(); st.edit = null; U.ov.resetScroll = true; U.renderOv(true); };
  U.A.restAdj = el => { if (!E.adjustRestTimer(+el.dataset.d)) return; U.renderOv(true); };
  U.A.restMini = () => { U.restMini = U.restMini === false; U.renderOv(true); };
  U.A.restSkip = () => { E.clearRestTimer(); U.renderOv(true); };
  const startRest = (secs, next) => { E.setRestTimer(secs, next); };

  function warmPage(n, wo, st) {
    st.warm = st.warm || {};
    const e1 = wo.items[0].exs[0], step = E.stepFor(e1.ex.step, e1.sug.u);
    const half = Math.max(0, Math.round(e1.sug.w * 0.5 / step) * step), tq = Math.max(0, Math.round(e1.sug.w * 0.75 / step) * step);
    const rows = D.WARMUP.map((x, i) => {
      const on = !!st.warm[i];
      const timer = x.secs ? `<button class="btn xs" style="margin-top:8px" data-a="timer" data-l="${esc(x.id === 'walk' ? 'Warm-up walk' : 'Balance')}" data-s="${x.id === 'balance' ? 30 : x.secs}">${U.I.timer}${x.id === 'balance' ? '0:30 a side' : mmss(x.secs)}</button>` : '';
      const ramp = x.ramp ? `<div class="sm tx2" style="margin-top:4px">${esc(e1.ex.short)}: <b>${fw(half)} ${e1.sug.u} × 6</b>, then <b>${fw(tq)} ${e1.sug.u} × 3</b>${e1.sug.first ? ' (from the suggested start)' : ''}</div>` : '';
      return `<div class="li" style="align-items:flex-start"><div class="fig">${x.rig ? U.rig(x.rig, 'warm', '', 30) : `<div style="height:60px;display:grid;place-items:center"><span class="num mu" style="font-size:20px">½ ¾</span></div>`}</div><div class="grow"><div class="t">${esc(x.name)}</div>${x.how ? `<div class="sm tx2" style="margin-top:3px">${esc(x.how)}</div>` : ''}${ramp}${timer}</div><button class="chk ${on ? 'on' : ''}" data-a="warmChk" data-i="${i}" aria-label="Mark ${esc(x.name)} done" aria-pressed="${on}"></button></div>`;
    }).join('');
    const ankle = n === 1 ? `<div class="note" style="margin-top:12px"><b>Day 1 ankle check, 2 min.</b> Big toe 9 cm from a wall, knee to the wall with the heel down. Log left and right cm and pain 0–10. Pain 3/10+? Feet higher on the leg press, calf holds instead of deep raises.
      <div class="row-flex" style="margin-top:10px">${['kL', 'kR'].map((k, i) => `<div class="grow"><div class="xs mu" style="margin-bottom:4px">${i ? 'Right' : 'Left'}, cm</div><input class="inp sm" style="width:100%" type="number" inputmode="decimal" step="0.5" value="${(E.day(1).ankleCheck || {})[k] || ''}" data-live="ankChk" data-k="${k}" aria-label="Knee-to-wall ${i ? 'right' : 'left'} cm"></div>`).join('')}<div class="grow"><div class="xs mu" style="margin-bottom:4px">Pain 0–10</div><input class="inp sm" style="width:100%" type="number" inputmode="numeric" min="0" max="10" value="${(E.day(1).ankleCheck || {}).p !== undefined ? E.day(1).ankleCheck.p : ''}" data-live="ankChk" data-k="p" aria-label="Ankle pain 0 to 10"></div></div></div>` : '';
    return `<div class="page"><div class="ex-name">Warm-up, 7 minutes</div><p class="tx2 sm" style="margin-top:4px">Then ${wo.power.length ? 'the power block' : 'straight into exercise 1'}.</p>${ankle}<div class="list" style="margin-top:12px">${rows}</div></div>`;
  }
  U.A.warmChk = el => { const st = U.ov.st; st.warm[el.dataset.i] = !st.warm[el.dataset.i]; if (st.warm[el.dataset.i]) { touchGymStart(U.ov.arg.n); U.sfx.clink(); } U.renderOv(true); };
  U.L.ankChk = el => { const L = E.day(1); L.ankleCheck = L.ankleCheck || {}; const v = parseFloat(el.value); if (isNaN(v)) delete L.ankleCheck[el.dataset.k]; else L.ankleCheck[el.dataset.k] = v; E.save(); };

  function powerPage(n, wo, st) {
    const L = E.day(n); L.power = L.power || {};
    return `<div class="page"><div class="ex-name">Power block</div><p class="tx2 sm" style="margin-top:4px">Up to 8 minutes. Every rep fast and crisp; rest fully between sets. Stop at the first ankle pinch.</p>
      ${wo.power[0] && wo.power[0].locked ? `<div class="banner y"><span class="ic">!</span><div>Jumps are locked (${wo.power[0].locked}), so it’s med-ball throws and calf work for now.</div></div>` : ''}
      ${wo.power.map((p, j) => {
        const m = D.POWER_MOVES[p.id], done = L.power[j] || 0;
        return `<div class="stage" style="margin:14px 0 0" data-a="rigToggle">${U.rig(m.rig, 'power')}</div><div class="row-flex" style="margin-top:10px"><div class="grow"><div class="h3">${esc(m.name)} ${p.sets}</div><div class="sm mu">${esc(m.how)}${p.note ? ` ${esc(p.note)}.` : ''}${p.swapped ? ' Replaces sprints until both jogs are cleared.' : ''}</div></div></div>
          <div class="chips" style="margin-top:10px">${Array.from({ length: p.n }, (_, k) => `<button class="chipb ${k < done ? 'on' : ''}" style="min-width:64px;height:44px" data-a="pwSet" data-j="${j}" data-k="${k}" data-r="${p.rest}">Set ${k + 1}</button>`).join('')}</div>`;
      }).join('')}</div>`;
  }
  U.A.pwSet = el => {
    const n = U.ov.arg.n, L = E.day(n), j = +el.dataset.j, k = +el.dataset.k;
    L.power[j] = (L.power[j] || 0) > k ? k : k + 1; E.save();
    if (L.power[j] > k) { touchGymStart(n); U.sfx.clink(); U.buzz(15); const wo = E.workout(n), p = wo.power[j]; if (k + 1 < p.n) startRest(+el.dataset.r, `Next: ${D.POWER_MOVES[p.id].name}, set ${k + 2}`); }
    U.renderOv(true);
  };

  const fmtPrev = h => {
    if (!h || !h.sets || !h.sets.length) return '';
    const u = h.u || S().unit, sameW = h.sets.every(s => s.w === h.sets[0].w);
    const setsTxt = sameW ? `${fw(h.sets[0].w)} ${u} × ${h.sets.map(s => s.r).join(', ')}` : `${h.sets.map(s => `${fw(s.w)}×${s.r}`).join(', ')} ${u}`;
    return `Last (Day ${h.d}): ${setsTxt}`;
  };
  function exPage(n, wo, it, st) {
    const idx = wo.items.indexOf(it), nxt = nextSet(it, n);
    const edEx = st.edit ? it.exs.find(e => e.id === st.edit.id) : null;
    const active = edEx || (nxt ? nxt.e : it.exs[0]);
    const exsHTML = it.exs.map(e => {
      const ex = e.ex, first = e.sug.first, prevRec = E.history(e.id, n).slice(-1)[0], prevTxt = fmtPrev(prevRec);
      const notes = e.notes.map(x => `<div class="banner ${/hold/i.test(x) ? 'r' : ''}" style="margin-top:8px"><span class="ic">${/hold/i.test(x) ? '!' : '›'}</span><div>${esc(x)}</div></div>`).join('');
      const cueOpen = st.cue === e.id;
      return `<div style="margin-top:${it.exs.indexOf(e) ? 22 : 14}px">
        <div class="row-flex"><div class="grow"><div class="ex-name">${esc(ex.name)}</div></div>${it.exs.length > 1 ? `<span class="tag">${e.key}</span>` : ''}</div>
        <div class="target"><span><b>${e.sets} × ${range(e)}</b>${ex.each ? ' each side' : ''}</span><span><b>${e.rir}</b> in the tank</span><span>rest <b>${mmss(e.rest)}</b></span></div>
        ${e.mode === 'skip' ? '' : `<div class="sug ${e.sug.up ? 'up' : ''}"><div><div class="xs mu">${first ? 'Start around' : 'Today'}</div><div class="w">${fw(e.sug.w)} ${e.sug.u}</div>${ex.perHand ? '<div class="xs mu">each hand</div>' : ''}</div><div class="grow sm tx2">${esc(e.sug.why)}${prevTxt ? `<div class="xs mu" style="margin-top:4px">${esc(prevTxt)}</div>` : ''}</div></div>`}
        ${notes}
        <div class="row-flex" style="gap:14px"><button class="linkbtn" data-a="cueTog" data-id="${e.id}">${cueOpen ? 'Hide steps' : 'Show steps'}</button><button class="linkbtn" data-a="sheet" data-v="ex" data-arg="${e.id}|${n}">Full guide and muscles</button>${!E.note(e.id) && st.noteEd !== e.id ? `<button class="linkbtn" data-a="noteEdit" data-id="${e.id}">Add note</button>` : ''}</div>
        ${noteBlock(e, st)}
        ${cueOpen ? `<p class="tx2 sm"><b>Key cue:</b> ${esc(ex.cue)}</p>${U.stepsHTML(ex, true)}<p class="sm mu" style="margin-top:10px"><b>If it’s taken:</b> ${esc(ex.alt)}</p>` : ''}
        ${e.mode === 'hold' ? holdBlock(n, e) : ''}${e.mode === 'skip' ? '<div class="empty">Skipped for the shoulder hold.</div>' : ''}
        ${e.mode === 'lift' ? setTable(n, it, e, nxt) : ''}
      </div>`;
    }).join('');
    const ord = order(it);
    const allDone = !nxt;
    const anyFirst = it.exs.some(e => e.sug.first && e.mode === 'lift');
    return `<div class="stage" data-a="rigToggle">${U.rig(active.ex.rig, wo.k === 'A' ? 'a' : 'b')}<span class="tapnote">Tap to pause</span></div>
      <div class="page" style="padding-top:8px"><div class="mu sm">Exercise ${it.n} of ${wo.items.length}</div>
      ${it.pair ? `<div class="note b" style="margin-top:8px"><b>Alternating pair.</b> One set of ${esc(it.exs[0].ex.short)}, rest ${mmss(it.rest)}, one set of ${esc(it.exs[1].ex.short)}, rest ${mmss(it.rest)}, and repeat. Different muscles, so each one recovers while you do the other. Same work in less time.</div>` : ''}
      ${anyFirst ? `<div class="banner y" style="margin-top:10px"><span class="ic">1</span><div><b>First time${it.exs.length > 1 ? ' on these' : ''}.</b> 2–3 quick feeler sets of 6, 1 min rest, going up each time until 10 reps leaves 3 in the tank. Log only your working sets.</div></div>` : ''}${exsHTML}
      ${allDone && ord.length ? `<div class="banner g"><span class="ic">✓</span><div><b>${it.exs.map(e => e.ex.short).join(' and ')} done.</b> ${idx < wo.items.length - 1 ? 'On to the next one.' : 'That was the last exercise.'}</div></div>` : ''}</div>`;
  }
  function noteBlock(e, st) {
    const t = E.note(e.id);
    if (st.noteEd === e.id) return `<div class="pin ed"><label class="xs mu" for="note-${e.id}">Your note for ${esc(e.ex.short)}: seat, pin, grip, machine</label>
      <textarea id="note-${e.id}" class="inp" rows="2" maxlength="${E.NOTE_MAX}" enterkeyhint="done" data-live="noteLive" data-id="${e.id}" placeholder="Seat 4, back pad 2, neutral grip">${esc(t)}</textarea>
      <div class="row-flex" style="margin-top:8px"><span class="xs mu grow">Shows here every session.</span>${t ? `<button class="btn xs ghost" data-a="noteClear" data-id="${e.id}">Clear</button>` : ''}<button class="btn xs pri" data-a="noteDone">Done</button></div></div>`;
    return t ? `<button class="pin" data-a="noteEdit" data-id="${e.id}" aria-label="Edit your note: ${esc(t)}">${U.I.pin}<span class="grow">${esc(t)}</span><span class="xs mu">Edit</span></button>` : '';
  }
  U.A.noteEdit = el => {
    U.ov.st.noteEd = el.dataset.id; U.renderOv(true);
    // Focus inside the tap itself, so Android opens the keyboard.
    const ta = U.$(`#note-${el.dataset.id}`); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
  };
  U.L.noteLive = el => { E.setNote(el.dataset.id, el.value); };
  U.A.noteDone = () => { U.ov.st.noteEd = null; U.buzz(8); U.renderOv(true); };
  U.A.noteClear = el => { E.setNote(el.dataset.id, ''); U.ov.st.noteEd = null; U.toast('Note cleared'); U.renderOv(true); };
  function holdBlock(n, e) {
    const L = E.day(n); L.holds = L.holds || {}; const d = L.holds[e.id] || 0;
    return `<div class="chips" style="margin-top:10px">${[0, 1, 2].map(k => `<button class="chipb ${k < d ? 'on' : ''}" style="min-width:76px;height:44px" data-a="holdSet" data-id="${e.id}" data-k="${k}">Hold ${k + 1}</button>`).join('')}</div><button class="btn xs" style="margin-top:8px" data-a="timer" data-l="Calf hold" data-s="30">${U.I.timer}0:30</button>`;
  }
  U.A.holdSet = el => { const n = U.ov.arg.n, L = E.day(n); L.holds = L.holds || {}; const k = +el.dataset.k, id = el.dataset.id; L.holds[id] = (L.holds[id] || 0) > k ? k : k + 1; if (L.holds[id] > k) touchGymStart(n); E.save(); U.sfx.clink(); U.renderOv(true); };
  U.A.cueTog = el => { const st = U.ov.st; st.cue = st.cue === el.dataset.id ? null : el.dataset.id; U.renderOv(true); };
  /* Set table: every set on one screen. SET | PREVIOUS | weight | REPS | check. */
  const effOf = (e, n) => { const st = U.ov.st; st.eff = st.eff || {}; return st.eff[e.id] || (st.eff[e.id] = { rir: e.rir, ank: st.ank || 0 }); };
  function setTable(n, it, e, nxt) {
    const done = setsOf(e.id, n), rec = recOf(e.id, n), prevRec = E.history(e.id, n).slice(-1)[0];
    const nextI = done.length, u = rec ? rec.u : draft(e, Math.min(nextI, e.sets - 1), n).u, eff = effOf(e, n);
    const rows = Array.from({ length: Math.max(e.sets, done.length) }, (_, i) => {
      const s = done[i], key = `${n}:${e.id}:${i}`, d = s ? null : draft(e, i, n), pv = prevRec && prevRec.sets[i];
      const w = s ? s.w : d.blank ? '' : fw(d.w), r = s ? s.r : d.r, can = s ? i === done.length - 1 : i === nextI;
      const isNx = !s && nxt && nxt.e === e && nxt.i === i;
      return `<div class="st-row ${s ? 'on' : ''} ${isNx ? 'nx' : ''}">
        <span class="st-n">${i + 1}</span>
        <button class="st-pv" data-a="tPrev" data-k="${key}" ${pv && !s ? '' : 'disabled'} aria-label="Copy last time">${pv ? `${fw(E.convertWeight(pv.w, prevRec.u || u, u))} × ${pv.r}` : '–'}</button>
        <input class="st-in" type="number" inputmode="decimal" min="0" step="0.5" value="${w}" placeholder="${s ? '' : fw(e.sug.w)}" enterkeyhint="next" data-live="tW" data-k="${key}" aria-label="Set ${i + 1} weight">
        <input class="st-in" type="number" inputmode="numeric" min="0" step="1" value="${r}" enterkeyhint="${s ? 'done' : 'go'}" data-live="tR" data-k="${key}" aria-label="Set ${i + 1} reps">
        <button class="st-ck ${s ? 'on' : ''}" data-a="tChk" data-id="${e.id}" data-i="${i}" ${can ? '' : 'disabled'} aria-pressed="${!!s}" aria-label="${s ? 'Undo' : 'Complete'} set ${i + 1}">${U.I.check}</button></div>`;
    }).join('');
    /* warm-up sets: not logged, shown until the first working set is ticked */
    const st = U.ov.st, wo = E.workout(n), firstLift = wo && wo.items[0].exs[0].id === e.id;
    const d0 = draft(e, Math.min(nextI, e.sets - 1), n), workW = rec && done.length ? done[done.length - 1].w : (d0.blank ? e.sug.w : d0.w);
    st.wu = st.wu || {}; const wuOn = st.wu[e.id] || (st.wu[e.id] = []);
    const wus = !e.sug.first && !done.length ? E.warmupSets(workW, u, e.ex.step, firstLift) : [];
    const wuRows = wus.map((x, i) => `<div class="st-row wu ${wuOn[i] ? 'on' : ''}"><span class="st-n">W</span><span class="st-pv">Warm-up</span><span class="st-in ro">${fw(x.w)}</span><span class="st-in ro">${x.r}</span><button class="st-ck ${wuOn[i] ? 'on' : ''}" data-a="tWu" data-id="${e.id}" data-i="${i}" aria-pressed="${!!wuOn[i]}" aria-label="Warm-up set ${i + 1} done">${U.I.check}</button></div>`).join('');
    const pl = e.ex.plates && workW > 0 ? E.plateLoad(workW, u, 0) : null;
    const plLine = pl ? `<button class="st-pl" data-a="sheet" data-v="plates" data-arg="${workW}|${u}|0"><span class="xs mu">Load each side</span><b>${pl.plates.length ? pl.plates.map(fw).join(' + ') : 'nothing'}</b>${pl.left ? `<span class="xs mu"> (${fw(pl.left)} ${u} short)</span>` : ''}<span class="grow"></span>${U.I.chev}</button>` : '';
    return `<div class="st" role="group" aria-label="${esc(e.ex.short)} sets">
      <div class="st-row st-h"><span>Set</span><span>Previous</span><button class="st-u" data-a="tUnit" data-id="${e.id}" aria-label="Switch unit, now ${u}">${u}${e.ex.perHand ? ' each' : ''} ⇄</button><span>Reps</span><span>✓</span></div>${wuRows}${rows}</div>${plLine}
      ${wus.length ? `<div class="xs mu" style="margin-top:6px">W = warm-up sets, not logged. ${firstLift ? 'First lift of the day: two ramp sets.' : 'One light primer set for this movement.'}</div>` : ''}
      <div class="st-eff"><span class="xs mu">Reps left in the tank <b>(aim ${e.rir})</b></span><div class="chips">${[0, 1, 2, 3, 4].map(x => `<button class="chipb sm ${eff.rir === x ? 'on' : ''}" data-a="tEff" data-id="${e.id}" data-f="rir" data-v="${x}" aria-pressed="${eff.rir === x}">${x === 4 ? '4+' : x}</button>`).join('')}</div>
      <span class="xs mu">Ankle pain 0–10</span><div class="chips">${[0, 1, 2, 3, 4, 5].map(x => `<button class="chipb sm ${eff.ank === x ? (x >= 3 ? 'on r' : 'on') : ''}" data-a="tEff" data-id="${e.id}" data-f="ank" data-v="${x}" aria-pressed="${eff.ank === x}">${x === 5 ? '5+' : x}</button>`).join('')}</div>
      <span class="xs mu">Applies to the next set you tick. Tap Previous to copy last time.</span></div>`;
  }
  const keyParts = k => { const [nn, id, ii] = k.split(':'); return [+nn, id, +ii]; };
  U.L.tW = el => {
    const [n, id, i] = keyParts(el.dataset.k), rec = recOf(id, n), v = parseFloat(el.value);
    if (rec && rec.sets[i]) { if (!isNaN(v) && v >= 0) { rec.sets[i].w = v; E.saveExercise(n, id, rec); } return; }
    const [e] = findEx(id, n); if (!e) return; const d = draft(e, i, n);
    if (el.value.trim() === '') { d.blank = true; return; }
    if (!isNaN(v)) { d.w = Math.max(0, v); d.blank = false; }
  };
  U.L.tR = el => {
    const [n, id, i] = keyParts(el.dataset.k), rec = recOf(id, n), v = parseInt(el.value, 10);
    if (isNaN(v) || v < 0) return;
    if (rec && rec.sets[i]) { rec.sets[i].r = v; E.saveExercise(n, id, rec); return; }
    const [e] = findEx(id, n); if (e) draft(e, i, n).r = v;
  };
  U.A.tPrev = el => {
    const [n, id, i] = keyParts(el.dataset.k), [e] = findEx(id, n); if (!e) return;
    const pv = (E.history(id, n).slice(-1)[0] || {}), ps = pv.sets && pv.sets[i]; if (!ps) return;
    const d = draft(e, i, n); d.w = E.convertWeight(ps.w, pv.u || d.u, d.u); d.r = ps.r; d.blank = false; U.buzz(8); U.renderOv(true);
  };
  U.A.tWu = el => { const st = U.ov.st, id = el.dataset.id, i = +el.dataset.i; st.wu = st.wu || {}; const a = st.wu[id] || (st.wu[id] = []); a[i] = !a[i]; if (a[i]) { touchGymStart(U.ov.arg.n); U.buzz(10); } U.renderOv(true); };
  U.A.tEff = el => { const [e] = findEx(el.dataset.id, U.ov.arg.n); if (!e) return; const f = effOf(e, U.ov.arg.n); f[el.dataset.f] = +el.dataset.v; if (el.dataset.f === 'ank') U.ov.st.ank = +el.dataset.v; U.renderOv(true); };
  U.A.tUnit = el => {
    const n = U.ov.arg.n, id = el.dataset.id, [e] = findEx(id, n); if (!e) return;
    const rec = recOf(id, n), oldU = rec ? rec.u : draft(e, 0, n).u, newU = oldU === 'kg' ? 'lb' : 'kg';
    if (rec) { rec.sets = rec.sets.map(s => Object.assign({}, s, { w: E.convertWeight(s.w, oldU, newU) })); rec.u = newU; E.saveExercise(n, id, rec); }
    for (let i = 0; i < Math.max(e.sets, setsOf(id, n).length + 1); i++) {
      const k = `${n}:${id}:${i}`; U.ov.st.d = U.ov.st.d || {}; const d = U.ov.st.d[k] || draft(e, i, n);
      if (d.u !== newU) { if (!d.blank && d.w > 0) d.w = E.convertWeight(d.w, d.u, newU); d.u = newU; }
    }
    U.renderOv(true);
  };
  U.A.tChk = el => {
    const n = U.ov.arg.n, id = el.dataset.id, i = +el.dataset.i, rec = recOf(id, n);
    if (rec && rec.sets[i]) { E.removeSet(n, id, i); E.clearRestTimer(); U.buzz(8); U.renderOv(true); return; }
    const [e] = findEx(id, n); if (!e) return;
    const d = draft(e, i, n), f = effOf(e, n); d.rir = f.rir; d.ank = f.ank;
    if (d.blank) { const inp = U.$(`input[data-k="${n}:${id}:${i}"]`); U.toast('Enter a weight (0 for body weight)'); if (inp) inp.focus(); return; }
    if (!(d.r > 0)) { U.toast('Enter your reps'); return; }
    U.A.logSet(el);
  };
  function setCard(n, it, e, i, isNext) {
    const done = setsOf(e.id, n)[i], who = it.exs.length > 1 ? `<span class="who">${esc(e.ex.short)}</span>` : '';
    const editing = !!(U.ov.st.edit && U.ov.st.edit.id === e.id && U.ov.st.edit.i === i);
    if (done && !editing) return `<div class="set done"><div class="set-sum"><span class="b sm">Set ${i + 1}</span>${who}<span class="w">${fw(done.w)} ${(recOf(e.id, n) || {}).u || ''} × ${done.r}</span><span class="grow xs mu">${done.rir === undefined ? '' : `${done.rir} left`}${done.ank ? `, ankle ${done.ank}` : ''}</span><button class="btn xs ghost" data-a="undoSet" data-id="${e.id}" data-i="${i}" aria-label="Edit set ${i + 1}">Edit</button></div></div>`;
    if (!isNext && !editing) return `<div class="set" style="opacity:.55;padding:10px 12px"><div class="set-sum"><span class="b sm">Set ${i + 1}</span>${who}<span class="grow xs mu">${range(e)} reps</span></div></div>`;
    const d = draft(e, i, n), key = `${n}:${e.id}:${i}`;
    const prevRec = E.history(e.id, n).slice(-1)[0], prevSet = prevRec && prevRec.sets[i];
    return `<div class="set next"><div class="set-h"><span class="lab">Set ${i + 1} of ${e.sets}</span>${who}<span class="grow"></span><span class="xs mu">${prevSet ? `last ${fw(prevSet.w)}×${prevSet.r} · ` : ''}target ${range(e)} reps</span></div>
      <div class="set-grid"><div><div class="lb"><span>Weight</span><button class="unit-btn" data-a="dUnit" data-k="${key}" aria-label="Switch weight unit, currently ${d.u}">${d.u}</button>${e.ex.perHand ? '<span>each hand</span>' : ''}</div><div class="step"><button data-a="dAdj" data-k="${key}" data-f="w" data-d="-1" aria-label="Less weight">−</button><input class="v" style="width:100%;background:none;border:0;color:inherit;font:400 24px var(--fd);text-align:center;outline:none;min-width:0" type="number" inputmode="decimal" min="0" step="0.5" value="${d.blank ? '' : fw(d.w)}" data-live="dW" data-k="${key}" aria-label="Weight"><button data-a="dAdj" data-k="${key}" data-f="w" data-d="1" aria-label="More weight">+</button></div></div>
      <div><div class="lb"><span>Reps</span></div><div class="step"><button data-a="dAdj" data-k="${key}" data-f="r" data-d="-1" aria-label="Fewer reps">−</button><div class="v">${d.r}</div><button data-a="dAdj" data-k="${key}" data-f="r" data-d="1" aria-label="More reps">+</button></div></div></div>
      <div class="rir-row"><div class="lb xs mu" style="margin-bottom:5px">Reps left in the tank (aim for ${e.rir})</div><div class="chips">${[0, 1, 2, 3, 4].map(x => `<button class="chipb ${d.rir === x ? 'on' : ''}" data-a="dSet" data-k="${key}" data-f="rir" data-v="${x}" aria-pressed="${d.rir === x}">${x === 4 ? '4+' : x}</button>`).join('')}</div></div>
      <div class="rir-row"><div class="lb xs mu" style="margin-bottom:5px">Ankle pain</div><div class="chips">${[0, 1, 2, 3, 4, 5].map(x => `<button class="chipb ${d.ank === x ? (x >= 3 ? 'on r' : 'on') : ''}" data-a="dSet" data-k="${key}" data-f="ank" data-v="${x}" aria-pressed="${d.ank === x}">${x === 5 ? '5+' : x}</button>`).join('')}</div></div>
      ${editing ? `<button class="btn pri wide logbtn" data-a="logSet" data-id="${e.id}" data-i="${i}">${U.I.check}Save set ${i + 1}</button><div class="row-flex" style="margin-top:8px"><button class="btn sm grow" data-a="cancelEdit">Cancel</button><button class="btn sm danger grow" data-a="delSet" data-id="${e.id}" data-i="${i}">Delete set</button></div>`
        : `<button class="btn pri wide logbtn" data-a="logSet" data-id="${e.id}" data-i="${i}">${U.I.check}Log set ${i + 1}</button>`}</div>`;
  }
  const findEx = (id, n) => { let r = null, it0 = null; E.workout(n).items.forEach(it => it.exs.forEach(e => { if (e.id === id) { r = e; it0 = it; } })); return [r, it0]; };
  U.A.dAdj = el => {
    const d = U.ov.st.d[el.dataset.k], f = el.dataset.f, dd = +el.dataset.d;
    if (f === 'r') d.r = Math.max(0, d.r + dd);
    else { const id = el.dataset.k.split(':')[1], ex = D.EX[id]; const st = E.stepFor(ex.step, d.u); d.w = Math.max(0, Math.round(((d.blank ? 0 : d.w) + dd * (ex.step === 'leg' ? st / 2 : st)) * 100) / 100); d.blank = false; }
    U.buzz(8); U.renderOv(true);
  };
  U.L.dW = el => {
    const d = U.ov.st.d[el.dataset.k];
    if (el.value.trim() === '') { d.blank = true; return; }
    const v = parseFloat(el.value);
    if (!isNaN(v)) { d.w = Math.max(0, v); d.blank = false; if (v < 0) el.value = '0'; }
  };
  U.A.dSet = el => { const d = U.ov.st.d[el.dataset.k]; d[el.dataset.f] = +el.dataset.v; if (el.dataset.f === 'ank') U.ov.st.ank = +el.dataset.v; U.renderOv(true); };
  U.A.dUnit = el => {
    const key = el.dataset.k, d = U.ov.st.d[key];
    if (!d) return;
    const [nn, id] = key.split(':'), n = +nn, ex = D.EX[id];
    const oldU = d.u, newU = oldU === 'kg' ? 'lb' : 'kg';
    const isUntouchedStart = ex && !E.history(id, n).length && !setsOf(id, n).length && !d.blank && d.w === ex.start[oldU];
    if (isUntouchedStart) d.w = ex.start[newU];
    else if (!d.blank && d.w > 0) d.w = E.convertWeight(d.w, oldU, newU);
    d.u = newU;
    U.renderOv(true);
  };
  U.A.logSet = el => {
    const n = U.ov.arg.n, id = el.dataset.id, i = +el.dataset.i;
    const [e, it] = findEx(id, n); if (!e) return;
    const wasEdit = !!(U.ov.st.edit && U.ov.st.edit.id === id && U.ov.st.edit.i === i);
    const d = draft(e, i, n);
    const inp = U.$(`input[data-k="${n}:${id}:${i}"]`);
    if (inp) {
      if (inp.value.trim() === '') { U.toast('Enter a weight (0 for body weight)'); inp.focus(); return; }
      const v = parseFloat(inp.value);
      if (isNaN(v)) { U.toast('Enter a valid weight'); inp.focus(); return; }
      d.w = Math.max(0, v); d.blank = false;
    }
    touchGymStart(n);
    let rec = recOf(id, n);
    if (!rec) rec = { d: n, u: d.u, lo: e.lo, hi: e.hi, target: e.sets, rir: e.rir, sets: [] };
    if (rec.sets.length && rec.u !== d.u) rec.sets = rec.sets.map(s => Object.assign({}, s, { w: Math.round(E.fromKg(E.toKg(s.w, rec.u), d.u) * 100) / 100 }));
    rec.u = d.u; rec.lo = e.lo; rec.hi = e.hi; rec.target = e.sets; rec.rir = e.rir;
    const prev = E.bestE1(id, n), e1 = E.e1rm(E.toKg(d.w, d.u), d.r);
    rec.sets[i] = { w: d.w, r: d.r, rir: d.rir, ank: d.ank };
    rec.sets = rec.sets.filter(Boolean);
    E.saveExercise(n, id, rec);
    if (U.ov.st.d) delete U.ov.st.d[`${n}:${id}:${i}`];
    if (wasEdit) U.ov.st.edit = null;
    const isPR = prev > 0 && e1 > prev * 1.005 && !(U.ov.st.prs || []).some(p => p.id === id && p.e1 >= e1);
    U.sfx.clink(); U.buzz(25);
    if (isPR) { U.ov.st.prs = (U.ov.st.prs || []).concat([{ id, e1, w: d.w, r: d.r, u: d.u }]); setTimeout(() => { U.confetti(); U.sfx.level(); U.toast(`PR: ${e.ex.short}, ${fw(d.w)} ${d.u} × ${d.r}. Estimated max ${U.f1(e1)} kg`); }, 120); }
    if (!wasEdit) {
      const nx = nextSet(it, n);
      if (nx) startRest(it.pair ? it.rest : e.rest, `Next: ${nx.e.ex.short}, set ${nx.i + 1}`);
      else if (U.ov.st.i < U.ov.st.steps.length - 2) startRest(e.rest, 'Then the next exercise');
    }
    U.renderOv(true);
    if (d.ank >= 3 && !E.ankleHold(n)) setTimeout(() => U.confirm('Ankle 3/10 or more', 'Stop rule: stop jumps and split squats now. For 7 days do leg press with feet higher, leg curl and calf holds, then pass the ankle test again.', 'Start the 7-day hold', 'Not now', () => { S().ankle.holdFrom = n; E.save(); U.renderOv(true); }), 250);
  };
  U.A.undoSet = el => {
    const n = U.ov.arg.n, id = el.dataset.id, i = +el.dataset.i, rec = recOf(id, n);
    if (!rec || !rec.sets[i]) return;
    const s = rec.sets[i];
    U.ov.st.d = U.ov.st.d || {};
    U.ov.st.d[`${n}:${id}:${i}`] = { w: s.w, r: s.r, rir: s.rir, ank: s.ank || 0, u: rec.u };
    U.ov.st.edit = { id, i };
    U.renderOv(true);
  };
  U.A.cancelEdit = () => {
    if (U.ov.st.edit && U.ov.st.d) delete U.ov.st.d[`${U.ov.arg.n}:${U.ov.st.edit.id}:${U.ov.st.edit.i}`];
    U.ov.st.edit = null; U.renderOv(true);
  };
  U.A.delSet = el => {
    const n = U.ov.arg.n, id = el.dataset.id, i = +el.dataset.i;
    E.removeSet(n, id, i);
    if (U.ov.st.d) Object.keys(U.ov.st.d).forEach(k => { if (k.startsWith(`${n}:${id}:`)) delete U.ov.st.d[k]; });
    U.ov.st.edit = null; E.clearRestTimer(); U.renderOv(true);
  };
  function jogPage(n) {
    return `<div class="stage">${U.rig('jog', 'power')}</div><div class="page"><div class="ex-name">Easy treadmill jog, 15 minutes</div>
      <p class="tx2" style="margin-top:6px">Conversational pace, flat or 1% incline. It tests the ankle before any sprinting in weeks 8–10. Tomorrow morning the app asks how the ankle feels.</p>
      <button class="btn pri wide" style="margin-top:14px" data-a="timer" data-l="Easy jog" data-s="900">${U.I.timer}Start 15:00</button>
      <button class="btn wide" style="margin-top:8px" data-a="jogDone" data-n="${n}">${E.day(n).jog ? 'Jog logged' : 'Mark the jog done'}</button></div>`;
  }
  U.A.jogDone = el => { const n = +el.dataset.n, L = E.day(n); L.jog = !L.jog; if (L.jog) { touchGymStart(n); U.sfx.clink(); } E.save(); U.renderOv(true); };
  function donePage(n, wo, L) {
    let sets = 0, vol = 0;
    wo.items.forEach(it => it.exs.forEach(e => { const r = recOf(e.id, n); if (r) r.sets.forEach(s => { sets++; vol += E.toKg(s.w, r.u) * s.r * (e.ex.perHand ? 2 : 1); }); }));
    const prs = E.prs().filter(p => p.d === n);
    const mins = L.gym.start ? Math.max(0, Math.round(((L.gym.end || Date.now()) - L.gym.start) / 60000)) : 0;
    const planned = wo.items.reduce((a, it) => a + it.exs.reduce((b, e) => b + (e.mode === 'lift' ? e.sets : 0), 0), 0);
    return `<div class="page" style="text-align:center;padding-top:26px"><div class="pl ${E.session(n).col}" style="width:120px;height:120px;margin:0 auto"><span class="num" style="font-size:44px">${n}</span></div>
      <div class="ex-name" style="margin-top:16px">${L.gym.done ? 'Session saved' : 'Session summary'}</div>
      <div class="stats" style="text-align:left"><div class="stat"><div class="num">${mins}</div><div class="lb">minutes</div></div><div class="stat"><div class="num">${sets}<span class="mu" style="font-size:15px">/${planned}</span></div><div class="lb">sets logged</div></div><div class="stat"><div class="num">${U.fmtK(E.fromKg(vol, S().unit))}</div><div class="lb">${S().unit} moved</div></div></div>
      ${(() => { const prev = E.workoutLog().find(w => w.n < n && w.k === wo.k && w.vol > 0); if (!prev || !vol) return ''; const pct = Math.round((vol / prev.vol - 1) * 100); return `<p class="sm" style="margin-top:10px;color:${pct >= 0 ? 'var(--ok)' : 'var(--mu)'}">${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct)}% volume vs your last ${esc(E.session(prev.n).name)} (Day ${prev.n})</p>`; })()}
      ${(() => { const m = E.workoutMuscles(n); return m.prim.length ? `<div class="sec" style="text-align:left;margin-top:16px"><h2 class="h3" style="margin-bottom:8px">Muscles trained</h2>${U.musclesHTML(m, wo.k === 'A' ? 'a' : 'b')}</div>` : ''; })()}
      ${prs.length ? `<div class="note g" style="text-align:left;margin-top:12px"><b>${prs.length} PR${prs.length > 1 ? 's' : ''} today.</b> ${prs.map(p => `${esc(D.EX[p.id].short)} (${U.f1(p.e)} kg est. max)`).join(', ')}</div>` : ''}
      ${sets < planned ? `<p class="sm mu" style="margin-top:12px">${planned - sets} planned set${planned - sets > 1 ? 's' : ''} not logged. That’s fine if you had to cut it short; the next session adjusts.</p>` : ''}
      <p class="sm tx2" style="margin-top:12px">Next time’s weights are already worked out on every exercise.</p>
      <button class="btn pri wide" style="margin-top:18px" data-a="gymFinish" data-n="${n}">${L.gym.done ? 'Close' : `Finish and load ${D.XP.gym + prs.length * D.XP.pr} kg`}</button>
      <div class="list" style="margin-top:22px;text-align:left">${wo.items.map((it, j) => `<div class="li" data-a="gGo" data-i="${1 + (wo.power.length ? 1 : 0) + j}"><div class="n">${it.n}</div><div class="grow"><div class="t">${it.exs.map(e => esc(e.ex.short)).join(' + ')}</div><div class="s">${it.exs.map(e => { const r = recOf(e.id, n); return r ? r.sets.map(s => `${fw(s.w)}×${s.r}`).join(', ') : 'not logged'; }).join(' | ')}</div></div>${U.I.chev}</div>`).join('')}</div></div>`;
  }
  U.A.gymFinish = el => {
    const n = +el.dataset.n, L = E.day(n);
    if (!L.gym.done) { L.gym.done = true; L.gym.end = Date.now(); E.save(); U.sfx.done(); U.buzz('40,60,40'); U.confetti(); U.toast(`${E.session(n).name} saved`); }
    U.closeOv();
  };

  /* ================= SWIM ================= */
  U.OV.swim = {
    render(o) {
      const n = o.arg.n, s = E.session(n), sp = E.swimPlan(n), L = E.day(n);
      L.swim = L.swim || {}; L.swim.parts = L.swim.parts || [];
      const test = s.swimTest, st = S().swim[n] || {}, dr = o.st.t || (o.st.t = { a: st.t400 ? mmss(st.t400) : '', b: st.t200 ? mmss(st.t200) : '' });
      const a = E.parseTime(dr.a), b = E.parseTime(dr.b), p = a && b && a > b ? (a - b) / 2 : null;
      const parts = test ? `<ol class="steps" style="margin-top:6px">${D.SWIM.test.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <div class="row-flex" style="margin-top:12px"><div class="grow"><div class="xs mu" style="margin-bottom:5px">400 m time (m:ss)</div><input class="inp" inputmode="numeric" placeholder="7:00" value="${esc(dr.a)}" data-live="swOvT" data-s="a" aria-label="400 m time"></div><div class="grow"><div class="xs mu" style="margin-bottom:5px">200 m time (m:ss)</div><input class="inp" inputmode="numeric" placeholder="3:20" value="${esc(dr.b)}" data-live="swOvT" data-s="b" aria-label="200 m time"></div></div>
        <div class="row-flex" style="margin-top:12px;gap:22px"><div><div class="xs mu">Test pace / 100 m</div><div class="pace" style="font-size:36px" id="swoP">${p ? mmss(p) : '–:––'}</div></div><div><div class="xs mu">Easy pace</div><div class="pace" style="font-size:36px" id="swoE">${p ? mmss(p + 8) : '–:––'}</div></div></div>
        <p class="xs mu" style="margin-top:4px">(400 time − 200 time) ÷ 2. Example: 7:00 and 3:20 gives 1:50.</p>` :
        sp.parts.map((x, i) => `<div class="swpart" data-a="swPart" data-i="${i}" style="cursor:pointer"><span class="m">${x.m}</span><div><div class="b">${esc(x.what)}</div><div class="xs mu">${esc(x.note)}</div>${x.target ? `<div class="sm" style="color:var(--acc)">Target ${mmss(x.target)} per 100 m</div>` : x.main ? '<div class="xs mu">No test pace yet: swim it at the session effort.</div>' : ''}</div><button class="chk ${L.swim.parts[i] ? 'on' : ''}" aria-label="Mark ${esc(x.what)} done" aria-pressed="${!!L.swim.parts[i]}"></button></div>`).join('');
      return {
        style: U.accStyle(s.col),
        head: U.ovHead(test ? 'Swim test' : sp.name, `Day ${n}, effort ${sp.effort}/10${L.swim.done ? ', saved' : ''}`),
        body: `<div class="stage">${U.rig('swim', 'swim')}</div><div class="page">
          <div class="row-flex"><div class="grow"><div class="ex-name">${test ? 'Swim test' : sp.name}</div><div class="sm mu">${sp.time}${test ? '' : `, ${sp.total.toLocaleString('en-CA')} m`}</div></div>${sp.pace && !test ? `<div style="text-align:right"><div class="xs mu">Test pace</div><div class="pace">${mmss(sp.pace)}</div></div>` : ''}</div>
          <div style="margin-top:10px">${parts}</div>
          <div class="sec"><h2 class="h3" style="margin-bottom:8px">How did it feel?</h2><div class="xs mu" style="margin-bottom:6px">Effort, 1 to 10 (target ${sp.effort})</div><div class="chips">${[4, 5, 6, 7, 8, 9, 10].map(x => `<button class="chipb ${L.swim.rpe === x ? 'on' : ''}" data-a="swSet" data-f="rpe" data-v="${x}">${x}</button>`).join('')}</div>
            <div class="xs mu" style="margin:12px 0 6px">Shoulder</div><div class="chips">${[['0', 'Fine'], ['2', 'A bit sore'], ['3', 'Pinch or sore 2+']].map(([v, l]) => `<button class="chipb ${String(L.swim.sh) === v ? (v === '3' ? 'on r' : 'on') : ''}" data-a="swSet" data-f="sh" data-v="${v}">${l}</button>`).join('')}</div></div>
          <div class="sec"><h2 class="h3" style="margin-bottom:6px">Pool rules</h2><ul class="bul">${D.SWIM.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="note" style="margin-top:12px">With Meal 3 today: 750 mL water with ¼ tsp salt and lemon. Lunch within the hour after the swim.</div></div>`,
        foot: `<button class="btn pri grow" data-a="swDone" data-n="${n}">${L.swim.done ? 'Close' : test ? 'Save test and finish' : `Finish swim, load ${D.XP.swim} kg`}</button>`,
      };
    },
  };
  U.L.swOvT = el => {
    const dr = U.ov.st.t; dr[el.dataset.s] = el.value;
    const a = E.parseTime(dr.a), b = E.parseTime(dr.b), p = a && b && a > b ? (a - b) / 2 : null;
    U.$('#swoP').textContent = p ? mmss(p) : '–:––'; U.$('#swoE').textContent = p ? mmss(p + 8) : '–:––';
  };
  U.A.swPart = el => { const L = E.day(U.ov.arg.n), i = +el.dataset.i; L.swim.parts[i] = !L.swim.parts[i]; if (L.swim.parts[i]) U.sfx.clink(); E.save(); U.renderOv(true); };
  U.A.swSet = el => {
    const n = U.ov.arg.n, L = E.day(n), f = el.dataset.f; L.swim[f] = +el.dataset.v; E.save(); U.renderOv(true);
    if (f === 'sh' && +el.dataset.v >= 3 && !E.shoulderHold(n)) U.confirm('Shoulder warning', 'Stop rule: a sharp pinch lifting your arm, pain that wakes you, or soreness over 2/10 for 48 hours means pausing freestyle and incline pressing for 7 days. Rows, face pulls, backstroke and kick stay.', 'Start the 7-day shoulder hold', 'Not now', () => { S().flags.shoulderFrom = n; E.save(); U.renderOv(true); });
  };
  U.A.swDone = el => {
    const n = +el.dataset.n, L = E.day(n);
    if (E.isSwimTest(n)) {
      const dr = U.ov.st.t, a = E.parseTime(dr.a), b = E.parseTime(dr.b);
      if (a && b && a > b) S().swim[n] = { t400: a, t200: b, pace: (a - b) / 2 };
      else if (!L.swim.done) { U.toast('Enter both times as m:ss, the 400 slower than the 200'); return; }
    }
    if (!L.swim.done) { L.swim.done = true; L.swim.ts = Date.now(); E.save(); U.sfx.done(); U.buzz('40,60,40'); U.confetti(); }
    U.closeOv();
  };

  /* ================= COOK MODE ================= */
  const tpl = (txt, v) => txt.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? (typeof v[k] === 'number' ? v[k].toLocaleString('en-CA') : v[k]) : m));
  U.OV.cook = {
    awake: true,
    render(o) {
      const n = o.arg.n, L = E.day(n);
      L.cook = L.cook || {};
      const b = n ? E.batchFor(n) : { days: 2, idx: 2, label: 'Starter batch' };
      const idx = L.cook.idx !== undefined ? L.cook.idx : (o.arg.idx !== undefined ? o.arg.idx : b.idx);
      const v = Object.assign({}, D.BATCH_TXT[idx], { rice: E.rice(idx), water: E.riceWater(idx) });
      const start = L.cook.start, el = start ? (Date.now() - start) / 60000 : null;
      o.st.min = el === null ? null : Math.floor(el); o.st.days = v.days;
      let cur = -1; if (el !== null) D.COOK_STEPS.forEach((s, i) => { if (s.at <= el) cur = i; });
      const stepRows = D.COOK_STEPS.map((s, i) => {
        const tx = tpl(s.txt, v);
        const timer = s.timer ? `<button class="btn xs" style="margin-top:8px" data-a="timer" data-l="${esc(s.timer.label)}" data-s="${s.timer.secs}">${U.I.timer}${esc(s.timer.label)} ${mmss(s.timer.secs)}</button>` : '';
        const extra = s.parts ? U.partsCalc('cook', v.days) : s.divide ? divCalc(s.divide, v.days) : '';
        return `<div class="cstep ${i === cur ? 'now' : i < cur ? 'past' : ''}" data-at="${s.at}" ${i === cur ? 'id="cnow"' : ''}><div class="at">${Math.floor(s.at / 60)}:${String(s.at % 60).padStart(2, '0')}</div><div class="tx"><span class="bar" style="--c:${U.MC[s.col]}"></span>${esc(tx)}${timer ? `<div>${timer}</div>` : ''}${extra}</div></div>`;
      }).join('');
      const timers = E.timers().filter(t => t.kind !== 'rest' && (!t.fired || (t.firedAt || t.end) > Date.now() - 20000));
      return {
        style: U.accStyle('white'),
        head: U.ovHead(n ? `Cook day, Day ${n}` : 'Starter batch', `${b.label}, ${v.days} days${L.cook.done ? ', saved' : ''}`),
        body: `<div class="page">
          <div class="seg">${['4 days', '3 days', '2 days'].map((l, i) => `<button class="${idx === i ? 'on' : ''}" data-a="cookIdx" data-v="${i}">${l}</button>`).join('')}</div>
          <p class="xs mu" style="margin-top:6px">Rice level: ${S().riceLvl === 0 ? 'normal' : S().riceLvl < 0 ? 'Cut Toggle' : 'Fuel Boost'}, ${E.rice(idx)} g dry rice.${v.days < 4 ? ` A ${v.days}-day batch runs the same order, a bit quicker.` : ''}</p>
          <div class="clock" style="margin-top:12px"><div class="grow"><div class="xs mu">${start ? 'Cooking for' : 'Ready when you are'}</div><div class="num">${start ? `<span data-el="${start}">0:00</span>` : '0:00'}</div></div>${start ? `<button class="btn sm" data-a="cookClock" data-v="0">Reset</button>` : `<button class="btn pri sm" data-a="cookClock" data-v="1">${U.I.play}Start the clock</button>`}</div>
          ${timers.length ? `<div class="note b" style="margin-top:10px">${timers.map(t => `<div class="row-flex" style="padding:3px 0"><span class="grow">${esc(t.label)}</span><span class="num" style="font-size:20px" data-cd="${t.end}">${mmss(Math.max(0, (t.end - Date.now()) / 1000))}</span><button class="btn xs ghost" data-a="stopTimer" data-id="${t.id}">${t.end <= Date.now() ? 'Clear' : 'Stop'}</button></div>`).join('')}</div>` : ''}
          <div class="sec" style="margin-top:18px"><h2 class="h3">The plan, minute by minute</h2>${U.gantt(el)}</div>
          <div class="sec" style="margin-top:14px">${stepRows}</div>
          <div class="sec"><h2 class="h3" style="margin-bottom:6px">Weigh these out first</h2>${U.batchTable(idx)}</div>
          <div class="sec"><h2 class="h3" style="margin-bottom:6px">Before you press start</h2><ul class="bul">${D.PREP.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="sec"><h2 class="h3" style="margin-bottom:6px">Where it all goes</h2>${U.boxMap()}</div>
          <div class="sec"><h2 class="h3" style="margin-bottom:6px">Into the fridge</h2><ul class="bul"><li>Everything into the fridge within 2 hours of cooking, rice within 1 hour. Portion it hot into the open boxes; lids on once the steam stops.</li><li>${esc(D.LABELS)}</li><li>Fridge at 4°C or colder.</li></ul></div></div>`,
        foot: `<button class="btn pri grow" style="--acc:var(--yellow);--acc-tx:#0B111B" data-a="cookDone" data-n="${n}">${L.cook.done ? 'Close' : n ? `Finish cook day, load ${D.XP.cook} kg` : 'Finish starter batch'}</button>`,
      };
    },
    tick(o, now) {
      const L = E.day(o.arg.n);
      if (!L.cook || !L.cook.start) return;
      const el = ((now || Date.now()) - L.cook.start) / 60000;
      const m = Math.floor(el);
      if (m === o.st.min) return;
      o.st.min = m;
      // Update progress line and active cook step in place so typing in calculators never loses focus.
      const pct = Math.min(100, el / 75 * 100).toFixed(2) + '%';
      U.$$('#overlay-root .g-now').forEach(g => { g.style.left = pct; });
      const rows = U.$$('#overlay-root .cstep[data-at]');
      let cur = -1;
      rows.forEach((r, i) => { if (+r.dataset.at <= el) cur = i; });
      rows.forEach((r, i) => {
        r.classList.toggle('now', i === cur);
        r.classList.toggle('past', i < cur);
        if (i === cur) r.id = 'cnow'; else if (r.id === 'cnow') r.removeAttribute('id');
      });
    },
  };
  function divCalc(what, days) {
    const k = 'div-' + what, v = U.draft[k];
    return `<div class="row-flex" style="margin-top:8px"><input class="inp sm" style="width:130px" type="number" inputmode="numeric" min="0" placeholder="Total ${what}, g" value="${v || ''}" data-live="divLive" data-in="divSet" data-k="${k}" aria-label="Total ${what} in grams"><span class="sm tx2" id="${k}">${v ? `÷ ${days} = <b class="num" style="font-size:18px">${Math.round(v / days)} g</b> a box` : `then ÷ ${days}`}</span></div>`;
  }
  U.L.divLive = el => { const k = el.dataset.k, v = parseFloat(el.value) || null; U.draft[k] = v; const days = (U.ov && U.ov.st.days) || 4; const out = U.$('#' + k); if (out) out.innerHTML = v ? `÷ ${days} = <b class="num" style="font-size:18px">${Math.round(v / days)} g</b> a box` : `then ÷ ${days}`; };
  U.A.divSet = () => {};
  U.A.cookIdx = el => { const L = E.day(U.ov.arg.n); L.cook.idx = +el.dataset.v; E.save(); U.renderOv(true); };
  U.A.cookClock = el => { const L = E.day(U.ov.arg.n); if (el.dataset.v === '1') { L.cook.start = Date.now(); U.buzz(20); } else delete L.cook.start; E.save(); U.renderOv(true); };
  U.A.cookDone = el => {
    const n = +el.dataset.n, L = E.day(n);
    if (!L.cook.done) {
      L.cook.done = true; L.cook.end = Date.now();
      E.save(); U.sfx.done(); U.buzz('40,60,40'); U.confetti(); U.toast('Cook day saved. Label the lids!');
    }
    U.closeOv();
  };

  /* ================= MOBILITY ================= */
  const MOB = [{ rig: 'anklerock', name: 'Knee-to-wall ankle rocks', secs: 120, half: 'Switch legs' }, { rig: 'doorway', name: 'Doorway chest stretch', secs: 120, half: 'Switch arms' }];
  U.OV.mob = {
    awake: true,
    render(o) {
      const st = o.st; st.p = st.p || 0;
      const ph = MOB[Math.min(st.p, 1)], fin = st.p >= 2;
      const left = st.end ? Math.max(0, (st.end - Date.now()) / 1000) : (st.left !== undefined ? st.left : ph.secs);
      return {
        style: U.accStyle('white'),
        head: U.ovHead('Mobility, 4 minutes', fin ? 'Done' : `Part ${st.p + 1} of 2`),
        body: fin ? `<div class="page" style="text-align:center;padding-top:40px"><div class="pl green" style="width:110px;height:110px;margin:0 auto"><span class="num" style="font-size:36px">4:00</span></div><div class="ex-name" style="margin-top:16px">Mobility done</div><p class="tx2" style="margin-top:6px">No other stretching needed.</p></div>` :
          `<div class="stage">${U.rig(ph.rig, 'mob')}</div><div class="page" style="text-align:center"><div class="ex-name">${ph.name}</div><div class="xs mu" style="margin-top:4px">${ph.half} at 1:00</div>
          <div class="num" style="font-size:84px;line-height:1.05;margin-top:12px" id="mobT">${mmss(Math.ceil(left))}</div>
          <div class="row-flex" style="justify-content:center;margin-top:10px">${st.end ? '<button class="btn" data-a="mobCtl" data-v="pause">Pause</button>' : `<button class="btn pri" data-a="mobCtl" data-v="go">${U.I.play}${st.left !== undefined && st.left < ph.secs ? 'Resume' : 'Start'}</button>`}<button class="btn ghost" data-a="mobCtl" data-v="skip">Skip part</button></div></div>`,
        foot: fin ? `<button class="btn pri grow" style="--acc:var(--green)" data-a="mobDone">Save, load 5 kg</button>` : '',
      };
    },
    tick(o) {
      const st = o.st; if (!st.end) return;
      const left = (st.end - Date.now()) / 1000, el = U.$('#mobT');
      if (el) el.textContent = mmss(Math.max(0, Math.ceil(left)));
      const ph = MOB[st.p];
      if (!st.halfDone && left <= ph.secs / 2) { st.halfDone = true; U.buzz('200,100,200'); U.sfx.clink(); U.toast(ph.half); }
      if (left <= 0) {
        U.sfx.alarm(); U.buzz('300,100,300'); st.p++; st.end = st.p < 2 ? Date.now() + MOB[st.p].secs * 1000 : null; st.left = undefined; st.halfDone = false;
        if (st.end) E.scheduleNative('mob', MOB[st.p].name, 'Mobility done', st.end); else E.cancelNative('mob');
        U.renderOv(true);
      }
    },
    onClose() { E.cancelNative('mob'); },
  };
  U.A.mobCtl = el => {
    const st = U.ov.st, v = el.dataset.v, ph = MOB[st.p];
    if (v === 'go') { st.end = Date.now() + (st.left !== undefined ? st.left : ph.secs) * 1000; E.scheduleNative('mob', ph.name, st.p === 0 ? 'Next: ' + MOB[1].name : 'Mobility done', st.end); }
    if (v === 'pause') { st.left = Math.max(0, (st.end - Date.now()) / 1000); st.end = null; E.cancelNative('mob'); }
    if (v === 'skip') { st.p++; st.end = st.p < 2 && st.end ? Date.now() + MOB[st.p].secs * 1000 : null; st.left = undefined; st.halfDone = false; if (st.end) E.scheduleNative('mob', MOB[st.p].name, 'Mobility done', st.end); else E.cancelNative('mob'); }
    U.renderOv(true);
  };
  U.A.mobDone = () => { const n = U.ov.arg.n; if (n >= 1 && n <= 84 && !E.done(n, 'mob')) E.toggle(n, 'mob', true); U.sfx.done(); U.closeOv(); };

  /* ================= TEST DAY ================= */
  const tdSummary = (id, v, u) => {
    const first = E.history(id)[0];
    const e1 = v && v.w > 0 && v.r > 0 ? E.e1rm(E.toKg(v.w, u), v.r) : null;
    const e0 = first ? E.sessionE1(first) : null;
    return `${e1 ? `Estimated max ${U.f1(e1)} kg` : 'Estimated max from weight and reps (tapered above 10 reps)'}${e0 ? `. Week 1: ${U.f1(e0)} kg${e1 && e0 > 0 ? `, <b style="color:${e1 >= e0 ? 'var(--ok)' : 'var(--bad)'}">${e1 >= e0 ? '+' : ''}${Math.round((e1 / e0 - 1) * 100)}%</b>` : ''}` : ''}`;
  };
  U.OV.test = {
    render(o) {
      const n = o.arg.n, L = E.day(n); L.test = L.test || {}; L.gym = L.gym || {};
      const rows = D.TEST_DAY.map((x, i) => {
        const v = L.test[x.id] || {};
        if (D.EX[x.id]) {
          const h = E.history(x.id), first = h[0];
          const u = v.u || (first && first.u) || S().unit;
          return `<div class="li" style="align-items:flex-start"><div class="fig">${U.rig(D.EX[x.id].rig, 'power', '', 30)}</div><div class="grow"><div class="t">${esc(x.what)}</div>
            <div class="row-flex" style="margin-top:8px;gap:8px"><input class="inp sm" type="number" inputmode="decimal" min="0" placeholder="${u}" value="${v.w || ''}" data-live="tdLive" data-id="${x.id}" data-f="w" data-u="${u}" aria-label="${esc(x.what)} weight in ${u}"><span class="unit">${u} ×</span><input class="inp sm" style="width:64px" type="number" inputmode="numeric" min="0" placeholder="reps" value="${v.r || ''}" data-live="tdLive" data-id="${x.id}" data-f="r" data-u="${u}" aria-label="${esc(x.what)} reps"></div>
            <div class="xs mu" style="margin-top:6px" id="td-e1-${x.id}">${tdSummary(x.id, v, u)}</div></div></div>`;
        }
        return `<div class="li" style="align-items:flex-start"><div class="fig">${U.rig(x.rig, 'power', '', 30)}</div><div class="grow"><div class="t">${esc(x.what)}</div><div class="row-flex" style="margin-top:8px"><input class="inp sm" style="width:110px" type="number" inputmode="decimal" min="0" step="0.01" value="${v.v || ''}" data-live="tdLive" data-id="${x.id}" data-f="v" aria-label="${esc(x.what)} in ${x.unit}"><span class="unit">${x.unit}</span></div></div></div>`;
      }).join('');
      return {
        style: U.accStyle('blue'),
        head: U.ovHead('Test day', `Day ${n}${L.gym.done ? ', saved' : ''}`),
        body: `<div class="page"><p class="tx2">${esc(D.TEST_DAY_NOTE)}</p><div class="list" style="margin-top:12px">${rows}</div></div>`,
        foot: `<button class="btn pri grow" data-a="tdDone" data-n="${n}">${L.gym.done ? 'Close' : `Save test day, load ${D.XP.test} kg`}</button>`,
      };
    },
  };
  U.L.tdLive = el => {
    const L = E.day(U.ov.arg.n), id = el.dataset.id, f = el.dataset.f;
    L.test = L.test || {}; L.test[id] = L.test[id] || {};
    const v = parseFloat(el.value);
    if (isNaN(v) || v < 0) delete L.test[id][f]; else L.test[id][f] = v;
    E.save();
    const out = U.$(`#td-e1-${id}`);
    if (out) out.innerHTML = tdSummary(id, L.test[id], el.dataset.u || S().unit);
  };
  U.A.tdIn = U.L.tdLive;
  U.A.tdDone = el => { const L = E.day(+el.dataset.n); if (!L.gym.done) { L.gym.done = true; E.save(); U.sfx.done(); U.confetti(); } U.closeOv(); };
})(window);
