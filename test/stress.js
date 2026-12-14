(() => {
  const errs = []; const E = ENG, U = window.U;
  const tryit = (lab, f) => { try { f(); } catch (e) { errs.push(lab + ': ' + e.message); } };
  const scenarios = [{}, { hold: 30 }, { shoulder: 50, easy: 60 }];
  scenarios.forEach((sc, si) => {
    const S = E.S();
    S.ankle.holdFrom = sc.hold; S.flags.shoulderFrom = sc.shoulder; S.flags.easyFrom = sc.easy;
    S.ankle.tests = si ? { 28: { pass: true, items: [1,1,1,1,1] } } : {};
    for (let n = 1; n <= 84; n++) {
      tryit(`today ${n}`, () => { U.dayN = n; U.tab = 'today'; U.render(); });
      const k = E.kind(n);
      if (k === 'A' || k === 'B') {
        tryit(`gym ${n}`, () => {
          U.openOv(E.isTestDay(n) ? 'test' : 'gym', { n });
          U.renderOv(true);
          U.closeOv();
        });
      } else if (k === 'R') tryit(`cook ${n}`, () => { U.openOv('cook', { n }); U.renderOv(true); U.closeOv(); });
      else tryit(`swim ${n}`, () => { U.openOv('swim', { n }); U.closeOv(); });
    }
  });
  ['plan', 'train', 'food', 'progress'].forEach(t => {
    tryit('tab ' + t, () => { U.tab = t; U.render(); });
  });
  tryit('train guides', () => { ['warm', 'power', 'rules', 'rir', 'tests', 'weeks', 'daily', 'pool', 'day1'].forEach(k => { U.open[k] = true; }); U.tab = 'train'; U.render(); });
  ['today', 'cook', 'shop', 'kitchen'].forEach(v => tryit('food ' + v, () => { U.sub.food = v; U.tab = 'food'; U.render(); }));
  ['workouts', 'body', 'badges'].forEach(v => tryit('progress ' + v, () => { U.sub.progress = v; U.tab = 'progress'; U.render(); }));
  tryit('settings', () => { U.openSheet('settings'); U.closeSheet(); });
  const sheets = [['day', 5], ['week', 6], ['ex', 'legpress|1'], ['ex', 'slcalf|40'], ['move', 'boxjump'], ['meal', 1], ['meal', 2], ['meal', 3], ['meal', 4], ['ninja'], ['batch'], ['rhythm'], ['supp'], ['rice'], ['why'], ['checkin', 14], ['checkin', 84], ['ankle', 28], ['swimtest', 37], ['timers'], ['day1'], ['badge', 'auto']];
  sheets.forEach(([s, a]) => tryit('sheet ' + s, () => { U.openSheet(s, a); U.closeSheet(); }));
  tryit('mob', () => { U.openOv('mob', { n: 3 }); U.closeOv(); });
  tryit('onboard', () => { U.openOv('onboard'); U.closeOv(); });
  return JSON.stringify({ errors: errs.slice(0, 20), count: errs.length });
})()
