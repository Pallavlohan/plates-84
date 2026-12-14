/* Plates 84 — Food tab: today's meals with ticks, cook, shop and kitchen.
   Also the meal, rice, supplement, Ninja, batch, week and why sheets. */
(function (G) {
  'use strict';
  const D = G.PLAN, E = G.ENG, U = G.U;
  const S = () => E.S();
  const esc = U.esc, mmss = U.mmss;

  /* ================= FOOD ================= */
  const SUBS = [['today', 'Today'], ['cook', 'Cook'], ['shop', 'Shop'], ['kitchen', 'Kitchen']];
  U.V.food = () => {
    if (!SUBS.some(s => s[0] === U.sub.food)) U.sub.food = 'today';
    const body = { today: foodToday, cook: foodCook, shop: foodShop, kitchen: foodKitchen }[U.sub.food];
    return `<div class="page food"><div class="top"><h1>Food</h1><button class="ib" data-a="sheet" data-v="why" aria-label="Why this menu">${U.I.info}</button></div>${U.seg('food', SUBS)}${body()}</div>`;
  };
  const LVL_NAME = l => l === 0 ? 'Normal' : l < 0 ? `Cut Toggle${l < -1 ? ' × ' + -l : ''}` : `Fuel Boost${l > 1 ? ' × ' + l : ''}`;

  /* today: the day's totals, the four meals (ticked here or on Today, it is the same tick), then the reference sheets */
  function foodToday() {
    const t = E.todayN(), n = E.clampN(t), m = E.dayMacros(n), tick = t >= 1 && t <= 84, L = S().riceLvl;
    const ms = D.MEALS.map(x => E.mealMacros(x.n, n)), tot = ms.reduce((s, x) => s + x.kcal, 0);
    const on = D.MEALS.map(x => tick && E.done(t, 'm' + x.n)), eaten = ms.reduce((s, x, i) => s + (on[i] ? x.kcal : 0), 0);
    const meal = (x, i) => `<div class="mrow${on[i] ? ' done' : ''}" style="--c:${U.MC['m' + x.n]}" data-a="sheet" data-v="meal" data-arg="${x.n}|${n}">${tick ? U.chkBtn(t, 'm' + x.n, on[i], `Meal ${x.n}, ${x.name}`) : `<span class="mrow-n">${x.n}</span>`}<button class="mrow-main" data-a="sheet" data-v="meal" data-arg="${x.n}|${n}"><span class="mrow-tx"><span class="mrow-time"><i class="dot"></i>${x.time} · Meal ${x.n}</span><span class="mrow-t">${esc(x.name)}</span></span><span class="mrow-k"><span class="num">${ms[i].kcal}</span><span class="mrow-p">${ms[i].p} g protein</span></span></button></div>`;
    const row = (v, title, sub) => `<div class="li" role="button" tabindex="0" data-a="sheet" data-v="${v}"><div class="grow"><div class="t">${title}</div><div class="s">${sub}</div></div>${U.I.chev}</div>`;
    return `<div class="fd-sum"><div class="fd-k"><span class="d40">${U.fmtK(m.kcal)}</span><span class="fd-ku">kcal${eaten ? ` · ${U.fmtK(eaten)} eaten` : ''}</span></div>
      <div class="fd-mac">${m.p} g protein · ${m.c} g carbs · ${m.f} g fat</div>
      <div class="mbar">${D.MEALS.map((x, i) => `<i class="${tick && !on[i] ? 'off' : ''}" style="--c:${U.MC['m' + x.n]};flex:${(ms[i].kcal / tot).toFixed(3)}"></i>`).join('')}</div>
      ${n < 8 ? '<p class="xs mu fd-note">From Day 8 the shake gets 12 g chia (about 2,630 kcal).</p>' : ''}</div>
      <div class="mrows">${D.MEALS.map(meal).join('')}</div>
      <div class="sec"><h2>Amounts and routine</h2><div class="list">${row('rice', `Rice level: ${LVL_NAME(L)}`, `4-day batch ${E.rice(0)} g dry rice, 3-day ${E.rice(1)} g`)}${row('supp', 'Supplements', `${D.SUPPS.daily.length} daily, ${D.SUPPS.finish.length} to finish, ${D.SUPPS.stop.length} to stop`)}${row('ninja', 'Rice and dal in the Ninja', 'Both pressure-cooker jobs and the parts system')}${row('batch', 'Batch amounts and setup', 'What to weigh for 4, 3 or 2 days')}${row('rhythm', 'Your week', 'Gym-day and cook-day times, and how batches line up')}</div></div>`;
  }

  /* cook: the next cook day, the 75-minute plan and the boxes */
  function foodCook() {
    const t = E.todayN(); let nx = 0;
    for (let n = Math.max(1, t); n <= 84; n++) if (E.kind(n) === 'R' && !(n === t && E.done(n, 'cook'))) { nx = n; break; }
    const b = nx ? E.batchFor(nx) : null;
    return `${t < 1 ? `<div class="card fd-card"><div class="eyebrow">Before Day 1</div><div class="h3 fd-h">Starter batch, 2 days</div><p class="sm tx2 fd-p">${esc(D.STARTER)}</p><button class="btn pri wide fd-go" data-a="cookStarter">${U.I.play}Start the starter batch</button></div>` : ''}
      ${nx ? `<div class="card fd-card"><div class="eyebrow">Next cook day</div><div class="h3 fd-h">${U.when(nx)}</div><p class="sm tx2 fd-p">${esc(b.label)}, ${b.days} days</p><button class="btn ${nx === t ? 'pri ' : ''}wide fd-go" data-a="startSession" data-n="${nx}">${U.I.play}${nx === t ? 'Start cook mode' : 'Open cook mode'}</button></div>` : ''}
      <div class="sec"><h2>Cook day, minute by minute</h2><p class="lead">75 minutes for a 4-day batch. Four things run at once: you, the Ninja, the stove and the air fryer. Colours show which meal each job is for.</p>${U.gantt(null)}</div>
      <div class="sec"><h2>Your 10 containers</h2>${U.boxMap()}</div>`;
  }

  /* shop: this week's fresh list, pantry flags, then Rotation B leftovers */
  function foodShop() {
    const t = E.clampN(Math.max(1, E.todayN())), w = E.week(t), got = (S().shop[w] = S().shop[w] || {});
    const n = D.SHOP_WEEK.filter(r => got[r[0]]).length, lowItems = D.SHOP_PANTRY.filter(r => S().low[r[0]]);
    const sub = r => esc([r[2], r[3]].filter(Boolean).join('. '));
    return `<p class="lead fd-lead">One fresh shop a week, on the hard-swim day after the swim. Pantry items only when they run low.</p>
      ${lowItems.length ? `<div class="sec"><div class="sec-h"><h2>Restock from pantry</h2><span class="tag r">${lowItems.length} low</span></div>
        <div class="list">${lowItems.map(r => `<div class="li" role="button" tabindex="0" aria-label="Restocked ${esc(r[1])}" data-a="low" data-k="${r[0]}"><span class="chk" aria-hidden="true"></span><div class="grow"><div class="t">${esc(r[1])}</div><div class="s">${sub(r)}</div></div></div>`).join('')}</div></div>` : ''}
      <div class="sec"><div class="sec-h"><h2>Week ${w} list</h2><span class="num sec-n">${n}/${D.SHOP_WEEK.length}</span></div>
        <div class="list">${D.SHOP_WEEK.map(r => `<div class="li shop${got[r[0]] ? ' got' : ''}" role="button" tabindex="0" aria-pressed="${!!got[r[0]]}" data-a="shop" data-w="${w}" data-k="${r[0]}"><span class="chk${got[r[0]] ? ' on' : ''}" aria-hidden="true"></span><div class="grow"><div class="t">${esc(r[1])}</div><div class="s">${esc(r[3])}</div></div><span class="num shop-q">${esc(r[2])}</span></div>`).join('')}</div>
        ${n ? `<button class="btn sm ghost fd-clear" data-a="shopClear" data-w="${w}">Clear ticks</button>` : ''}</div>
      <div class="sec"><h2>Pantry</h2><p class="lead">Tap anything that’s running low; it stays flagged until you tap it again.</p>
        <div class="list fd-pantry">${D.SHOP_PANTRY.map(r => { const low = !!S().low[r[0]]; return `<div class="li pantry${low ? ' low' : ''}" role="button" tabindex="0" aria-pressed="${low}" data-a="low" data-k="${r[0]}"><span class="dot"></span><div class="grow"><div class="t">${esc(r[1])}${low ? ' <span class="tag r">Low</span>' : ''}</div><div class="s">${sub(r)}</div></div></div>`; }).join('')}</div></div>
      <div class="dts fd-dts">${U.det('rotb', 'Already bought for Rotation B?', D.ROTATION_B.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join(''), 'Skyr, tempeh, edamame and the rest: how to use them up')}</div>`;
  }

  /* kitchen: reference, folded */
  const fixesBody = () => `${D.FIXES.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}
    <h3 class="h3">Changing calories at a check-in</h3><p>Only rice changes. Cook a different amount and keep the parts system as it is.</p>
    <table class="t"><thead><tr><th>Check-in result</th><th class="r">4 days / 3 days</th></tr></thead><tbody>${[[0, 'Normal'], [-1, '−150 kcal (Cut Toggle)'], [1, '+150 kcal (Fuel Boost)']].map(([l, nm]) => `<tr class="${S().riceLvl === l ? 'cur' : ''}"><td>${nm}</td><td class="r">${D.RICE_BASE[0] + D.RICE_PER_LVL[0] * l} g / ${D.RICE_BASE[1] + D.RICE_PER_LVL[1] * l} g</td></tr>`).join('')}</tbody></table>
    <button class="btn sm dt-btn" data-a="sheet" data-v="rice">Rice level</button>
    <h3 class="h3">Bored after Day 28? Change spices, not grams</h3>${D.BORED.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}
    <h3 class="h3">A bigger swap, only if you need it</h3><p>${esc(D.BIG_SWAP)}</p>`;
  function foodKitchen() {
    return `<div class="dts fd-dts">${[
      U.det('kit', 'Kit', `<div class="list">${D.KIT.map(r => `<div class="li"><div class="grow"><div class="t">${esc(r[0])}</div><div class="s">${esc(r[1])}</div>${r[2] ? `<div class="s tx2">${esc(r[2])}</div>` : ''}</div></div>`).join('')}</div>`, 'Ninja, air fryer, stove, blender, scale'),
      U.det('ninjanotes', 'Ninja notes', `<ul class="bul">${D.NINJA_NOTES.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, 'Looking after the ceramic pot'),
      U.det('boxes', 'Your 10 containers', U.boxMap(), 'Which box holds what'),
      U.det('storage', 'Storage, reheating, safety', `<p>Batch cooking is only safe if the cooling and reheating are right. These rules follow Health Canada’s guidance for leftovers.</p>${D.STORAGE.map(r => `<div class="note${/unsure|Rice/.test(r[0]) ? ' r' : ''}"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}`, 'Cooling, fridge, how long things keep'),
      U.det('reheat', 'Reheat times, from the fridge', `<table class="t"><tbody>${D.REHEAT.map(r => `<tr><td>${esc(r[0])}</td><td class="r">${esc(r[1])}</td></tr>`).join('')}</tbody></table><p class="xs mu dt-p">Microwaves differ. It’s done when the centre is steaming, not just the edges.</p>`, 'Microwave times for each box'),
      U.det('freezer', 'Freezer, if you need it', `<ul class="bul">${D.FREEZER.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, 'What keeps, and for how long'),
      U.det('fixes', 'When something goes wrong', fixesBody(), 'Fixes, changing calories, boredom, a bigger swap'),
    ].join('')}</div>`;
  }

  /* why this menu: the reasons that used to sit on the menu page */
  U.SH.why = () => ({ title: 'Why this menu', body: `<p class="tx2">One menu, the same every day, for at least the first 28 days. It’s your LockIn app’s Rotation A with the spirulina taken out.</p>
    <h3 class="h3 why-h">Why one menu, not a rotation</h3>${D.WHY_ONE.map(r => `<div class="note"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join('')}
    <h3 class="h3 why-h">Why 2,600 and not 2,450</h3><p class="tx2">${esc(D.WHY_2600)}</p><p class="sm mu why-p">Bored after Day 28? Change the spices, not the grams: Kitchen, under When something goes wrong.</p>
    <h3 class="h3 why-h">Why Rotation A</h3><ul class="bul">${D.WHY_A.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <p class="sm mu why-p">${esc(D.LOCKIN)}</p>` });

  /* ================= SHEETS: meal, supplements, rice, Ninja, batch, week; cook-day chart and boxes; shop actions ================= */
  const suppHTML = () => [['Take daily', D.SUPPS.daily, 'var(--ok)'], ['Finish, then don’t rebuy', D.SUPPS.finish, 'var(--yellow)'], ['Stop now', D.SUPPS.stop, 'var(--bad)']].map(([h, l, c]) => `<div class="b sm" style="margin:12px 0 4px;color:${c}">${h}</div>${l.map(r => `<div class="li" style="padding:8px 0"><span class="dot" style="--c:${c}"></span><div class="grow"><div class="t" style="font-size:14.5px">${esc(r[0])}</div><div class="s">${esc(r[1])}</div></div></div>`).join('')}`).join('');
  U.SH.supp = () => ({ title: 'Supplements', body: suppHTML() });
  U.SH.rice = () => ({ title: 'Rice level', body: `<p class="tx2">Each step is 40 g of dry rice a day (about 150 kcal), the same as LockIn’s toggles. Water stays at about 1.5 mL per gram of rice. Change it at a check-in, not day to day.</p>
    <table class="t" style="margin-top:12px"><thead><tr><th>Level</th><th class="r">4 days</th><th class="r">3 days</th><th class="r">kcal a day</th></tr></thead><tbody>${[-2, -1, 0, 1, 2].map(l => `<tr class="${S().riceLvl === l ? 'cur' : ''}"><td>${LVL_NAME(l)}</td><td class="r">${D.RICE_BASE[0] + D.RICE_PER_LVL[0] * l} g</td><td class="r">${D.RICE_BASE[1] + D.RICE_PER_LVL[1] * l} g</td><td class="r">${l > 0 ? '+' : ''}${l * 150}</td></tr>`).join('')}</tbody></table>
    <div class="chips" style="margin-top:14px">${[-2, -1, 0, 1, 2].map(l => `<button class="chipb ${S().riceLvl === l ? 'on y' : ''}" data-a="setRice" data-v="${l}">${l > 0 ? '+' : ''}${l}</button>`).join('')}</div>` });
  U.A.setRice = el => { S().riceLvl = +el.dataset.v; E.save(); U.toast(`Rice level: ${LVL_NAME(S().riceLvl)}`); U.refresh(); };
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
  const timeRow = r => `<div class="row trow"><span class="row-time">${r[0]}</span><span class="trow-t">${esc(r[1])}</span></div>`;
  U.SH.rhythm = () => ({ title: 'Your week', body: `<p class="tx2">Two cook days, on your two rest days. Each batch feeds the days until the next one, so no box is ever more than 4 days old.</p>
    <div class="sec" style="margin-top:14px"><h2 class="h3">A gym or pool day</h2><div class="rows">${D.GYM_DAY_TIMES.map(timeRow).join('')}</div></div>
    <div class="sec" style="margin-top:14px"><h2 class="h3">A cook day</h2><div class="rows">${D.COOK_DAY_TIMES.map(timeRow).join('')}</div></div>
    <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Starting the plan</h2><p class="tx2">${esc(D.STARTER)}</p></div>
    <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Where each meal comes from</h2><ul class="bul">${D.MEALS.map(m => `<li>Meal ${m.n}: ${esc(m.src)}.</li>`).join('')}</ul></div>
    <div class="sec" style="margin-top:14px"><h2 class="h3" style="margin-bottom:6px">Batches</h2><p class="tx2">${esc(D.BATCH_NOTE)}</p></div>` });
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
  U.A.shop = el => { const w = el.dataset.w, k = el.dataset.k, s = (S().shop[w] = S().shop[w] || {}); s[k] = !s[k]; if (s[k]) U.sfx.clink(); E.save(); U.refresh(); };
  U.A.shopClear = el => { S().shop[el.dataset.w] = {}; E.save(); U.refresh(); };
  U.A.low = el => { const k = el.dataset.k; S().low[k] = !S().low[k]; if (!S().low[k]) U.sfx.clink(); E.save(); U.refresh(); };
})(window);
