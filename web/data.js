/* Plates 84 — everything from the training plan and the Kitchen Playbook, as data. */
(function (G) {
  'use strict';
  const D = {};

  D.START = '2026-12-07';
  D.DAYS = 84;
  D.PATTERN = ['gym', 'SH', 'R', 'gym', 'SE', 'gym', 'R'];
  D.CHECKINS = [14, 28, 42, 56, 70, 84];
  D.SWIM_TESTS = [2, 37, 79];
  D.HOLIDAYS = { '12-25': 'Christmas Day', '12-26': 'Boxing Day', '01-01': "New Year's Day" };

  D.KINDS = {
    A: { name: 'Gym A', long: 'Full body, about 1 hour', col: 'red', letter: 'A' },
    B: { name: 'Gym B', long: 'Full body, about 1 hour', col: 'blue', letter: 'B' },
    SH: { name: 'Hard swim', long: '45 min of intervals', col: 'yellow', letter: 'H' },
    SE: { name: 'Easy swim', long: '45 min, steady', col: 'green', letter: 'E' },
    R: { name: 'Rest and cook', long: 'Walk and batch cook', col: 'white', letter: 'R' },
  };

  D.PHASES = [
    { name: 'Learn', from: 1, to: 4, line: 'Learn the lifts and find your weights.' },
    { name: 'Build', from: 5, to: 7, line: 'Jumps start. Week 6 is the easy week.' },
    { name: 'Peak', from: 8, to: 11, line: 'Heavier sets of 6 to 10, sprints and long jumps.' },
    { name: 'Test', from: 12, to: 12, line: 'Fewer sets, then test day and the finish.' },
  ];

  /* week-by-week (How it gets harder) */
  D.WEEKS = {
    1: { rir: '3', big: '3 × 8–12', squat: 'Goblet, heels raised if stiff', power: 'Med-ball chest pass 3 × 5', also: 'Day 1 runs about 70 min while you find your weights. Day 2: swim test.' },
    2: { rir: '2', big: '3 × 8–12, start adding weight', squat: 'Goblet, heels raised if stiff', power: 'Med-ball chest pass 3 × 5', also: 'Day 14 check-in: keep eating the same menu, whatever the scale says.' },
    3: { rir: '2', big: '3 × 8–12', squat: 'Goblet, flat feet once knee-to-wall reaches 9 cm', power: 'Med-ball rotational toss 3 × 5 each side', also: 'Gym B calf raise goes one leg at a time.' },
    4: { rir: '2', big: '3 × 8–12', squat: 'Goblet, flat feet once knee-to-wall reaches 9 cm', power: 'Med-ball rotational toss 3 × 5 each side', also: 'Day 28: ankle test and check-in.' },
    5: { rir: '2 big, 1 small', big: '3 × 8–12', squat: 'Split squat, back foot on the floor', power: 'Pogo hops 2 × 10, box jump 3 × 5 (50 cm, step down)', also: 'Jumps only if the ankle test passed. Leave 15 min early on power days.' },
    6: { rir: '4, easy week', big: '2 sets, same weights; small lifts 1 set', squat: 'Split squat, 2 sets', power: 'Box jump 2 × 5', also: '15 min easy treadmill jog after the gym on Days 36 and 41. Day 37 swim test. Day 42 check-in.' },
    7: { rir: '2 big, 1 small', big: '3 × 8–12', squat: 'Back foot on a bench only at 0/10 ankle pain', power: 'Pogo hops 2 × 10, long jump 3 × 5, box jump 2 × 5', also: 'Hard-swim main set becomes 5 × 200 m.' },
    8: { rir: '1', big: '4 × 6–10, heavier', squat: '3 × 8–12 each leg, heavier', power: '1st gym day: pogo hops 2 × 10, then 3 × 15 m sprints (90 s rest). 2nd gym day: pogo hops 2 × 10, long jump 3 × 5, skater hop 2 × 5 each side (stick 2 s).', also: 'Sprints only if both easy-week jogs felt fine the next morning (1/10 or less). Sessions run about 70 min. Day 56 check-in.' },
    9: { rir: '1', big: '4 × 6–10, heavier', squat: '3 × 8–12 each leg, heavier', power: 'Same as week 8.', also: 'Sessions run about 70 min.' },
    10: { rir: '1', big: '4 × 6–10, heavier', squat: '3 × 8–12 each leg, heavier', power: 'Same as week 8.', also: 'Day 70 check-in.' },
    11: { rir: '1', big: '4 × 6–10', squat: '3 × 8–12 each leg', power: 'Line hops 3 × 10, long jump 3 × 5, 5-10-5 shuttle × 4 (2 min rest)', also: 'Last hard week.' },
    12: { rir: '3', big: '2 sets on Days 78 and 81; small lifts 1 set', squat: 'Split squat, 2 sets', power: 'None; test day instead', also: 'Day 79 swim test. Day 83 test day. Day 84 finish check-in.' },
  };

  /* exercises */
  D.EX = {
    legpress: { name: '45° Leg Press', short: 'Leg press', rig: 'legpress', step: 'leg', perHand: false, plates: true, muscles: 'Quads and glutes',
      cue: 'Feet low-to-middle on the platform. Lower until your knees are deeply bent without your tailbone curling up, then drive through your whole foot.',
      alt: 'Hack squat or seated leg press. Sore ankle: feet higher.', start: { kg: 60, lb: 90 }, startTxt: '20 kg plate each side, then add 10–20 kg a side (45 lb plate each side). Plates only, never the sled.', log: 'Log plates only, or plates plus sled, never mixed.' },
    inclinedb: { name: '30° Incline Dumbbell Press', short: 'Incline DB press', rig: 'inclinedb', step: 'upper', perHand: true, muscles: 'Upper chest, front delts, triceps',
      cue: 'Bench at 30°, feet planted. Lower to the outer chest with elbows about 45° from your ribs, pause 1 s, press up and slightly in.',
      alt: 'Incline machine press or incline Smith press.', start: { kg: 10, lb: 20 }, startTxt: '10–12 kg each hand (20–25 lb).' },
    pulldown: { name: 'Neutral-Grip Lat Pulldown', short: 'Lat pulldown', rig: 'pulldown', step: 'upper', perHand: false, muscles: 'Lats and biceps',
      cue: 'Let your shoulders rise into a full stretch at the top. Lean back about 15° and drive your elbows down until the handles reach your upper chest.',
      alt: 'Assisted pull-up machine or single-arm cable pulldown.', start: { kg: 35, lb: 80 }, startTxt: '35–40 kg (80–90 lb).' },
    legcurl: { name: 'Seated Leg Curl', short: 'Leg curl', rig: 'legcurl', step: 'small', perHand: false, muscles: 'Hamstrings',
      cue: 'Knee lined up with the machine’s pivot, thigh pad clamped tight. Pause 1 s with your legs straight.',
      alt: 'Lying leg curl.', start: { kg: 25, lb: 50 }, startTxt: 'Very light to start.' },
    lpcalf: { name: 'Calf Raise on the Leg Press', short: 'Leg-press calf raise', rig: 'lpcalf', step: 'leg', perHand: false, plates: true, muscles: 'Calves',
      cue: 'Knees straight but not locked. Let your heels drop deep, pause 1 s, press through the ball of the big toe.',
      alt: 'Seated calf raise. Sore ankle: 3 × 30 s calf hold.', start: { kg: 40, lb: 90 }, startTxt: 'Very light to start.' },
    ohtri: { name: 'Overhead Cable Triceps Extension', short: 'Overhead triceps', rig: 'ohtri', step: 'small', perHand: false, muscles: 'Triceps, long head',
      cue: 'Rope, staggered stance, upper arms by your ears. Bend fully behind your head; extend without flaring your elbows.',
      alt: 'Seated two-hand overhead dumbbell extension.', start: { kg: 10, lb: 20 }, startTxt: 'Very light to start.' },
    latraise: { name: 'Lateral Raise', short: 'Lateral raise', rig: 'latraise', step: 'small', perHand: true, muscles: 'Side delts',
      cue: 'Raise about 30° in front of your sides, elbows leading, pinkies level. Stop at shoulder height, lower slowly. Smooth arc, no swinging.',
      alt: 'Single-arm cable or machine lateral raise.', start: { kg: 5, lb: 10 }, startTxt: '5–7 kg each hand (10–15 lb).' },
    facepull: { name: 'Cable Face Pull', short: 'Face pull', rig: 'facepull', step: 'small', perHand: false, stop2: true, muscles: 'Rear delts, upper back, rotator cuff',
      cue: 'Rope at eye level. Pull toward your forehead and turn your fists back so they finish behind your ears. Hold 1 s.',
      alt: 'Band pull-aparts plus side-lying dumbbell external rotation.', start: { kg: 15, lb: 30 }, startTxt: 'About 15 kg (30–35 lb).' },
    rdl: { name: 'Dumbbell Romanian Deadlift', short: 'DB Romanian deadlift', rig: 'rdl', step: 'leg', perHand: true, muscles: 'Hamstrings and glutes',
      cue: 'Knees slightly unlocked and kept there. Push your hips straight back, 3 s down, dumbbells close to your legs. Stand tall when your hips stop moving.',
      alt: '45° back extension or cable pull-through. Straps if grip fails.', start: { kg: 12.5, lb: 25 }, startTxt: 'Very light to start.' },
    inclinemach: { name: 'Incline Machine Press', short: 'Incline machine press', rig: 'inclinemach', step: 'upper', perHand: false, muscles: 'Upper chest, triceps',
      cue: 'Seat set so the handles line up with your upper chest, shoulder blades pinned to the pad. Pause 1 s in the stretch, press fast.',
      alt: 'Incline Smith press, or a flat machine chest press.', start: { kg: 20, lb: 40 }, startTxt: 'Very light to start.', note: 'Swapped in for more upper-chest work.' },
    row: { name: 'Chest-Supported Machine Row', short: 'Chest-supported row', rig: 'row', step: 'upper', perHand: false, muscles: 'Mid back, lats, biceps',
      cue: 'Chest glued to the pad. Let your shoulder blades reach forward, then drive your elbows back and hold 1 s.',
      alt: 'Chest-supported dumbbell row on a 30° bench, or seated cable row.', start: { kg: 25, lb: 50 }, startTxt: 'Very light to start.' },
    goblet: { name: 'Goblet Squat', short: 'Goblet squat', rig: 'goblet', step: 'small', perHand: false, muscles: 'Quads and glutes',
      cue: 'Dumbbell at your chest, knees over toes, 2 s down. Heels on small plates in weeks 1–2 if stiff; flat feet once knee-to-wall reaches 9 cm.',
      alt: 'Sore ankle: heels-raised goblet squat to a box, or leg extension plus leg press.', start: { kg: 12, lb: 25 }, startTxt: 'Very light to start.' },
    splitsq: { name: 'Dumbbell Split Squat', short: 'Split squat', rig: 'splitsq', step: 'small', perHand: true, each: true, muscles: 'Quads and glutes',
      cue: 'Back foot on the floor. Drop the back knee straight down toward the floor, front foot flat. On a bench from week 7 only at 0/10 ankle pain.',
      alt: 'Sore ankle: heels-raised goblet squat to a box, or leg extension plus leg press.', start: { kg: 8, lb: 15 }, startTxt: 'Very light to start.' },
    inclinecurl: { name: 'Incline Dumbbell Curl', short: 'Incline DB curl', rig: 'inclinecurl', step: 'small', perHand: true, muscles: 'Biceps',
      cue: 'Bench at 45°, head and upper back on the bench, elbows behind your body. Lower to a full straight-arm stretch.',
      alt: 'Behind-the-back cable curl or EZ-bar curl.', start: { kg: 7.5, lb: 15 }, startTxt: 'Very light to start.' },
    pallof: { name: 'Cable Pallof Press', short: 'Pallof press', rig: 'pallof', step: 'small', perHand: false, stop2: true, each: true, muscles: 'Abs and obliques (anti-rotation)',
      cue: 'Stand side-on to a cable at chest height, knees soft, ribs down. Press straight out, hold 2 s, don’t let it twist you.',
      alt: 'Slow dead bug or side plank.', start: { kg: 7.5, lb: 15 }, startTxt: 'Very light to start.' },
    slcalf: { name: 'Single-Leg Calf Raise off a Step', short: 'Single-leg calf raise', rig: 'slcalf', step: 'small', perHand: false, each: true, muscles: 'Calves',
      cue: 'Ball of the foot on a low step. Full heel drop, pause 1 s, rise all the way. Both legs together in weeks 1–2.',
      alt: 'Seated calf raise. Sore ankle: 3 × 30 s calf hold.', start: { kg: 0, lb: 0 }, startTxt: 'Body weight first.' },
  };

  /* step-by-step how-tos: primary and secondary muscles (keys from Body.NAME), numbered steps, common mistakes */
  D.HOW = {
    legpress: { prim: ['quads', 'glutes'], sec: ['adductors', 'hams'],
      steps: ['Sit with your back and hips flat on the pad. Feet hip-width, low to middle of the platform, toes slightly out.',
        'Push the platform up and release the safety handles. Hold the side grips.',
        'Lower the platform under control for about 2 s, letting your knees travel toward your chest.',
        'Stop just before your tailbone starts to curl off the seat.',
        'Drive through your whole foot until your legs are almost straight. Don’t lock your knees.',
        'After the last rep, lock the safety handles before you take your feet off.'],
      mist: ['Tailbone lifting off the pad at the bottom', 'Knees caving in', 'Locking the knees hard at the top', 'Pushing only through the toes'] },
    inclinedb: { prim: ['chest', 'fdelt'], sec: ['triceps'],
      steps: ['Set the bench to 30°. Sit with the dumbbells on your thighs.',
        'Lie back and kick the dumbbells up one at a time to above your shoulders.',
        'Pull your shoulder blades back and down, and keep your feet flat.',
        'Lower the dumbbells to the outside of your upper chest, elbows about 45° from your sides.',
        'Pause 1 s at the bottom without relaxing.',
        'Press up and slightly in until your arms are straight above your shoulders.'],
      mist: ['Elbows flared straight out to the sides', 'Bouncing out of the bottom', 'Bench set too steep, which turns it into a shoulder press', 'Bum lifting off the bench'] },
    pulldown: { prim: ['lats'], sec: ['biceps', 'midback', 'rdelt'],
      steps: ['Set the thigh pad so your legs are locked in. Fit the neutral-grip (palms facing) handle.',
        'Stand, grab the handle, and sit down with your arms straight.',
        'Let your shoulders rise up toward your ears for a full stretch.',
        'Lean back about 15° and pull your elbows down toward your back pockets.',
        'Bring the handle to your upper chest and squeeze for a moment.',
        'Let the weight pull your arms back up slowly, all the way to the stretch.'],
      mist: ['Leaning way back and swinging', 'Pulling with your hands instead of your elbows', 'Stopping short of the full stretch at the top', 'Shrugging up during the pull'] },
    legcurl: { prim: ['hams'], sec: ['calves'],
      steps: ['Adjust the back pad so your knee lines up with the machine’s pivot.',
        'Set the lower pad just above your heels and clamp the thigh pad down tight.',
        'Hold the handles and sit tall against the back pad.',
        'Curl your heels down and back as far as they go.',
        'Lower slowly until your legs are straight.',
        'Pause 1 s with your legs straight before the next rep.'],
      mist: ['Knee not lined up with the pivot', 'Thigh pad loose, so your hips lift', 'Short reps that never straighten the legs', 'Dropping the weight on the way up'] },
    lpcalf: { prim: ['calves'], sec: [],
      steps: ['Sit in the leg press and put only the balls of your feet on the bottom edge of the platform.',
        'Press the platform up with straight legs. Keep the safety handles locked on.',
        'Knees straight but not locked.',
        'Let your heels drop as far as they go, and pause 1 s in the stretch.',
        'Push through the ball of your big toe as high as you can.',
        'Lower slowly and repeat. Keep the feet steady on the edge.'],
      mist: ['Bending the knees to help', 'Bouncing at the bottom', 'Tiny half reps', 'Feet slipping on the edge: move them up if they slide'] },
    ohtri: { prim: ['triceps'], sec: [],
      steps: ['Fit the rope and set the pulley low. Grab the rope and turn away from the stack.',
        'Step forward into a staggered stance and lean slightly forward.',
        'Raise the rope above your head with your upper arms next to your ears.',
        'Bend your elbows and let your hands go down behind your head for a deep stretch.',
        'Straighten your arms forward and up, without letting your elbows spread out.',
        'Squeeze the back of your arms at the top, then lower again.'],
      mist: ['Elbows flaring wide', 'Upper arms dropping forward, turning it into a pullover', 'Arching your lower back', 'Cutting the stretch short'] },
    latraise: { prim: ['sdelt'], sec: ['fdelt', 'traps'],
      steps: ['Stand tall with a dumbbell in each hand at your sides, palms facing in.',
        'Bend your elbows slightly and keep them that way.',
        'Lift the dumbbells out and slightly forward, about 30° in front of your sides.',
        'Lead with your elbows and keep your little fingers level with your thumbs.',
        'Stop when your arms are level with your shoulders.',
        'Lower slowly, about 2 s, without swinging.'],
      mist: ['Swinging the body to get the weight up', 'Shrugging the shoulders up', 'Lifting above shoulder height', 'Thumbs turning down'] },
    facepull: { prim: ['rdelt', 'midback'], sec: ['traps', 'biceps'],
      steps: ['Set the pulley at eye level with a rope. Grab it with your thumbs at the rope ends.',
        'Step back until your arms are straight and the weight is off the stack.',
        'Stand tall with soft knees.',
        'Pull the rope toward your forehead, elbows high and wide.',
        'Turn your fists back so they finish beside your ears. Hold 1 s.',
        'Let your arms straighten slowly.'],
      mist: ['Pulling to the chin instead of the face', 'Elbows dropping low', 'Leaning back to move the weight', 'Going too heavy to hold the squeeze'] },
    rdl: { prim: ['hams', 'glutes'], sec: ['lowback', 'forearms'],
      steps: ['Stand with feet hip-width, a dumbbell in each hand in front of your thighs.',
        'Unlock your knees slightly and keep that bend the whole time.',
        'Push your hips straight back, letting the dumbbells slide down close to your legs.',
        'Keep your back flat and your chest proud. Take about 3 s to go down.',
        'Stop when your hips can’t move back any further, usually around mid-shin.',
        'Squeeze your glutes and push your hips forward to stand tall.'],
      mist: ['Rounding the back', 'Bending the knees more as you go down, turning it into a squat', 'Dumbbells drifting away from your legs', 'Leaning back at the top'] },
    inclinemach: { prim: ['chest'], sec: ['fdelt', 'triceps'],
      steps: ['Set the seat so the handles line up with your upper chest.',
        'Sit back with your shoulder blades pinned to the pad and feet flat.',
        'Grab the handles. Pause 1 s in the stretch with the handles at your chest.',
        'Press the handles out quickly until your arms are almost straight.',
        'Return under control to the stretch.'],
      mist: ['Seat too high or too low', 'Shoulders rolling forward off the pad', 'Locking the elbows hard', 'Half reps that skip the stretch'] },
    row: { prim: ['midback', 'lats'], sec: ['biceps', 'rdelt'],
      steps: ['Set the chest pad so your arms can just reach the handles when fully stretched.',
        'Sit with your chest pressed on the pad.',
        'Let your shoulder blades reach forward for the stretch.',
        'Drive your elbows back past your body.',
        'Squeeze your shoulder blades together and hold 1 s.',
        'Let your arms straighten slowly.'],
      mist: ['Chest coming off the pad', 'Jerking the weight', 'Shrugging toward the ears', 'Cutting the stretch short'] },
    goblet: { prim: ['quads', 'glutes'], sec: ['adductors', 'abs'],
      steps: ['Hold one dumbbell upright against your chest, hands under the top end.',
        'Feet a bit wider than hips, toes turned slightly out.',
        'Brace your stomach as if bracing for a light punch.',
        'Sit down between your heels for about 2 s, knees following your toes.',
        'Go as deep as you can with a flat back and heels down.',
        'Stand by driving through your whole foot.'],
      mist: ['Heels lifting', 'Knees caving in', 'Chest dropping forward', 'Rushing the way down'] },
    splitsq: { prim: ['quads', 'glutes'], sec: ['adductors', 'calves'],
      steps: ['Hold a dumbbell in each hand at your sides.',
        'Take a long step forward. Back heel up, front foot flat.',
        'Stand tall with most of your weight on the front leg.',
        'Drop your back knee straight down toward the floor.',
        'Stop just above the floor, then push up through your front foot.',
        'Finish all reps on one leg, then switch.'],
      mist: ['Stance too short, so the front heel lifts', 'Leaning far forward', 'Front knee caving in', 'Pushing off the back leg'] },
    inclinecurl: { prim: ['biceps'], sec: ['forearms'],
      steps: ['Set the bench to 45°. Sit back with your head and upper back on the pad.',
        'Let your arms hang straight down, elbows slightly behind your body.',
        'Palms facing forward.',
        'Curl the dumbbells up without moving your upper arms.',
        'Squeeze at the top for a moment.',
        'Lower slowly all the way to a straight arm.'],
      mist: ['Elbows swinging forward', 'Lifting your head and shoulders off the bench', 'Not straightening the arm at the bottom', 'Using momentum'] },
    pallof: { prim: ['abs', 'obliques'], sec: ['glutes'],
      steps: ['Set the cable at chest height. Stand side-on to it, holding the handle at your chest with both hands.',
        'Step away until the cable pulls on you. Feet hip-width, knees soft.',
        'Brace your stomach and keep your ribs down.',
        'Press the handle straight out in front of your chest.',
        'Hold 2 s without letting the cable twist you.',
        'Bring it back to your chest. Finish the reps, then face the other way.'],
      mist: ['Twisting toward the cable', 'Arching the back', 'Standing too close, so there’s no pull', 'Rushing the hold'] },
    slcalf: { prim: ['calves'], sec: [],
      steps: ['Stand on a low step on the ball of one foot. Hold something for balance.',
        'Let the other foot hang behind.',
        'Keep your knee straight but not locked.',
        'Lower your heel as far as it goes and pause 1 s.',
        'Rise up as high as you can onto the ball of your foot.',
        'Finish the reps, then switch legs.'],
      mist: ['Bouncing at the bottom', 'Bending the knee to push', 'Rolling onto the little toe', 'Rushing the reps'] },
  };
  Object.keys(D.HOW).forEach(k => Object.assign(D.EX[k], D.HOW[k]));

  /* sessions: big = counts as a big lift; std/peak = [sets, lo, hi] */
  D.GYM = {
    A: [
      { n: '1', id: 'legpress', big: true, std: [3, 8, 12], peak: [4, 6, 10], rest: 120 },
      { n: '2', id: 'inclinedb', big: true, std: [3, 8, 12], peak: [4, 6, 10], rest: 120, shoulder: true },
      { n: '3', id: 'pulldown', big: true, std: [3, 8, 12], peak: [4, 6, 10], rest: 120 },
      { n: '4', id: 'legcurl', std: [3, 10, 15], rest: 90 },
      { n: '5', id: 'lpcalf', std: [3, 10, 15], rest: 90, ankleAlt: 'Calf hold 3 × 30 s' },
      { n: '6', pair: [{ id: 'ohtri', std: [3, 10, 15] }, { id: 'latraise', std: [3, 12, 15] }], rest: 60 },
      { n: '7', id: 'facepull', std: [2, 15, 15], rest: 60 },
    ],
    B: [
      { n: '1', id: 'rdl', big: true, std: [3, 8, 12], peak: [4, 6, 10], rest: 120 },
      { n: '2', id: 'inclinemach', big: true, std: [3, 8, 12], peak: [4, 6, 10], rest: 120, shoulder: true },
      { n: '3', id: 'row', big: true, std: [3, 8, 12], peak: [4, 6, 10], rest: 120 },
      { n: '4', id: 'squat', big: true, std: [3, 8, 12], rest: 120, squat: true },
      { n: '5', pair: [{ id: 'inclinecurl', std: [3, 10, 15] }, { id: 'latraise', std: [3, 12, 15] }], rest: 60 },
      { n: '6', pair: [{ id: 'pallof', std: [2, 10, 10] }, { id: 'slcalf', std: [2, 12, 15], ankleAlt: 'Calf hold 3 × 30 s' }], rest: 45 },
    ],
  };
  D.BIG_RULE = { A: 'Big lifts are exercises 1–3.', B: 'Big lifts are exercises 1–4.' };

  D.WARMUP = [
    { id: 'walk', name: '3 min brisk incline walk or bike', rig: 'walk', secs: 180, how: 'Easy pace on a bike or a treadmill at an incline. You should be able to talk. It just warms you up.' },
    { id: 'anklerock', name: '10 knee-to-wall ankle rocks each side', rig: 'anklerock', reps: '10 each side', how: 'Face a wall, front foot about a hand-width away. Keep the heel down and push your knee forward to touch the wall, then back. Loosens the ankle for squats and the leg press.' },
    { id: 'balance', name: '30 s one-leg balance each side', rig: 'balance', secs: 60, how: 'Stand on one foot, no hands, for 30 s, then switch. Wakes up the small ankle muscles that protect it.' },
    { id: 'pullapart', name: '15 cable or band pull-aparts', rig: 'pullapart', reps: '15', how: 'Hold a band (or two cable handles) at chest height with straight arms. Pull your hands apart until the band touches your chest, squeezing your shoulder blades. Warms the upper back and shoulders.' },
    { id: 'ramp', name: 'Ramp up on no. 1: half weight × 6, then ¾ × 3', ramp: true, how: 'Two lighter sets on your first lift so the real sets feel smooth. They are not logged.' },
  ];

  D.POWER_MOVES = {
    chestpass: { name: 'Med-ball chest pass', rig: 'chestpass', how: 'Throw a light medicine ball hard into a wall from your chest, catch, reset.' },
    rottoss: { name: 'Med-ball rotational toss', rig: 'rottoss', how: 'Side-on to a wall, turn your hips and throw the ball across your body into it.' },
    pogo: { name: 'Pogo hops', rig: 'pogo', how: 'Small, quick two-foot bounces on the balls of your feet, ankles stiff.' },
    boxjump: { name: 'Box jump', rig: 'boxjump', how: 'Jump onto a 50 cm box, land softly, step down. Never jump down.' },
    longjump: { name: 'Long jump', rig: 'longjump', how: 'Two-foot jump forward as far as you can and stick the landing.' },
    skater: { name: 'Skater hop', rig: 'skater', how: 'Jump sideways from one foot to the other and hold each landing 2 s.' },
    linehops: { name: 'Line hops', rig: 'linehops', how: 'Fast two-foot hops back and forth over a line.' },
    sprint: { name: '15 m sprint', rig: 'sprint', how: 'From standing, accelerate hard for 15 m, walk back slowly.' },
    shuttle: { name: '5-10-5 shuttle', rig: 'shuttle', how: 'Sprint 5 m, touch the line, 10 m the other way, touch, 5 m back.' },
    jog: { name: 'Easy treadmill jog', rig: 'jog', how: '15 minutes, conversational pace. It tests the ankle before any sprinting.' },
  };
  /* by week: s1 = first gym day of the week, s2 = second */
  const P = (id, sets, n, rest, note) => ({ id, sets, n, rest, note });
  D.POWER = {
    1: { all: [P('chestpass', '3 × 5', 3, 60)] },
    2: { all: [P('chestpass', '3 × 5', 3, 60)] },
    3: { all: [P('rottoss', '3 × 5 each side', 3, 60)] },
    4: { all: [P('rottoss', '3 × 5 each side', 3, 60)] },
    5: { jumps: true, all: [P('pogo', '2 × 10', 2, 60), P('boxjump', '3 × 5', 3, 90, '50 cm, step down')] },
    6: { jumps: true, all: [P('boxjump', '2 × 5', 2, 90, '50 cm, step down')] },
    7: { jumps: true, all: [P('pogo', '2 × 10', 2, 60), P('longjump', '3 × 5', 3, 90), P('boxjump', '2 × 5', 2, 90)] },
    8: { jumps: true, s1: [P('pogo', '2 × 10', 2, 60), P('sprint', '3 × 15 m', 3, 90, '90 s rest')], s2: [P('pogo', '2 × 10', 2, 60), P('longjump', '3 × 5', 3, 90), P('skater', '2 × 5 each side', 2, 60, 'Stick 2 s')] },
    11: { jumps: true, all: [P('linehops', '3 × 10', 3, 60), P('longjump', '3 × 5', 3, 90), P('shuttle', '× 4', 4, 120, '2 min rest')] },
    12: { all: [] },
  };
  D.POWER[9] = D.POWER[8]; D.POWER[10] = D.POWER[8];
  D.POWER_LOCKED = [P('rottoss', '3 × 5 each side', 3, 60), P('chestpass', '3 × 5', 3, 60)];

  /* pool */
  D.SWIM = {
    SH: { name: 'Hard swim', time: '45 min in the water', dist: 'about 1,600 m', effort: 8,
      parts: [
        { m: 300, what: '300 m easy', note: 'Warm-up, free or back' },
        { m: 200, what: '4 × 50 m', note: 'Build speed, 20 s rest' },
        { m: 900, what: '9 × 100 m at test pace', note: '15 s rest', pace: 0, main: true, alt: { from: 43, m: 1000, what: '5 × 200 m at test pace', note: '1,700 m total' } },
        { m: 200, what: '200 m easy', note: 'Backstroke' },
      ] },
    SE: { name: 'Easy swim', time: '45 min in the water', dist: 'about 1,800 m', effort: 5,
      parts: [
        { m: 300, what: '300 m easy', note: 'Warm-up, free or back' },
        { m: 200, what: '200 m drills', note: 'Catch-up, fingertip drag' },
        { m: 1000, what: '4 × 250 m at test pace + 8 s per 100 m', note: '20 s rest, breathe every 3 strokes', pace: 8, main: true, slow: { m: 800, what: '4 × 200 m at test pace + 8 s per 100 m' } },
        { m: 300, what: '300 m easy', note: 'Backstroke' },
      ] },
    test: ['Warm up easy for 5–10 min', '400 m all-out at an even pace; note the time', '10 min easy swimming', '200 m all-out at an even pace; note the time'],
    rules: [
      'Pace off the deck clock. Wrist heart rate is off by 13–56 bpm underwater.',
      'No hand paddles. They overload the front of the shoulder.',
      'Breathe every 3 strokes so both sides work evenly.',
      'Finish every swim with easy backstroke.',
      'Warm shower straight after, then lunch within the hour. Post-swim hunger is real; this beats it.',
    ],
  };

  D.EVERYDAY = [
    '8,500 steps.',
    '4 minutes of mobility: 2 min knee-to-wall ankle rocks, 2 min doorway chest stretch. No other stretching needed.',
    'Weigh yourself each morning after the bathroom, before food.',
    'Gym or pool: leave at 11:00, home by 12:45. From week 5, leave at 10:45 on power-block days.',
    'In bed 19:30, up 04:00.',
  ];
  D.RESTDAY = [
    'Walk to 8,500 steps, easy pace.',
    '75-minute batch cook.',
    'First rest day of each week (Days 3, 10, 17…): measure your waist at the navel before food. Photos every second week.',
    'No gym, no extra workouts. Recovery is where the muscle gets built.',
  ];

  /* gym rules */
  D.START_TABLE = [
    ['Leg press', '20 kg plate each side, add 10–20 kg a side', '45 lb plate each side'],
    ['Incline dumbbell press', '10–12 kg each hand', '20–25 lb'],
    ['Lat pulldown', '35–40 kg', '80–90 lb'],
    ['Lateral raise', '5–7 kg each hand', '10–15 lb'],
    ['Face pull', 'about 15 kg', '30–35 lb'],
    ['Everything else', 'very light', ''],
  ];
  D.FIND_WEIGHT = 'Do 2–3 quick sets of 6 with 1 min rest, going up each time, until 10 reps leaves 3 in the tank. That’s your weight. Same method for Gym B on Day 4.';
  D.UNIT_NOTE = 'Log the leg press the same way every time: plates only, or plates plus sled, never mixed. Most GTA gyms use pounds; log whatever unit the equipment shows.';
  D.ADD_RULE = 'Keep the same weight until every set hits the top of the rep range at the right effort. Then add the smallest step and start again from the bottom.';
  D.ADD_EXAMPLE = [
    ['Session 1', '10, 9, 8', '60 kg', 'keep the weight'],
    ['Session 2', '11, 10, 9', '60 kg', 'keep'],
    ['Session 3', '12, 11, 11', '60 kg', 'keep'],
    ['Session 4', '12, 12, 12', '60 kg', 'every set at the top: add weight'],
    ['Session 5', '8, 8, 7', '65 kg', 'back to the bottom of the range'],
  ];
  D.STEPS_TXT = 'Leg press and Romanian deadlift +5 kg (10 lb). Presses, rows and pulldowns +2.5 kg (5 lb). Small dumbbell moves: the next dumbbell up.';
  D.REST_TABLE = [['Big lifts', '2:00'], ['Leg curl, leg-press calf raise', '1:30'], ['Between sets of an alternating pair', '1:00'], ['Pallof press and single-leg calf pair', '0:45']];
  D.SIDEWAYS = [
    ['Missed a gym day', 'Do it on the next free day and keep the A/B order. Never two gym days in a row.'],
    ['Gym or pool closed (Dec 25, Dec 26, Jan 1)', 'Move that session one day later, same rule.'],
    ['Busy week', 'A and B only, 45 min each (drop the last set of each small lift), plus one 40-min easy swim. Keep eating the same menu.'],
    ['Stalled two sessions on one lift', 'Watch your set-2 video, then add 1 rep or the smallest weight on set 1.'],
  ];
  D.LOG_RULE = 'Log every set: weight, reps, reps left, ankle pain 0–10. Film set 2 of new lifts from a 45° angle.';
  D.DAY1 = [
    ['Ankle check, 2 min', 'Big toe 9 cm from a wall, knee to the wall with the heel down. Log left and right cm and pain 0–10. Pain 3/10+? Feet higher on the leg press, calf holds instead of deep raises.'],
    ['Warm-up, 5 min', '3 min easy bike or incline walk, then the ankle rocks, one-leg balance and pull-aparts.'],
    ['Find your weights', 'Set the leg press safety catches first. Feeler sets of 6 on each lift until 10 reps leaves 3 in the tank.'],
    ['Film set 2', 'Leg press and incline press, phone on your bag at a 45° front-side angle. Check the cues while you rest, fix it on set 3, delete the clip.'],
    ['Log it', 'Weight, reps, reps left and ankle pain after every set. Expect about 70 minutes today; that’s normal.'],
  ];
  D.EVERY_REP = 'Every rep: 2 s down, fast up, full range. Pairs: alternate one set of each, resting the listed time in between. Face pulls and Pallof presses always stop 2 short.';

  /* tests and stop rules */
  D.ANKLE_TEST = [
    'Pain 1/10 or less walking, goblet squatting and doing one-leg calf raises, and the next morning.',
    'Knee-to-wall: barefoot, heel flat, knee touches the wall with toes 9 cm or more away, within 1.5 cm of your other side.',
    '20+ pain-free one-leg calf raises off a step on the injured side, at least 90% of the other side.',
    '30 s barefoot one-leg balance, no hopping, no hands.',
    '10 rhythmic two-foot pogo hops with no pain, swelling or wobble.',
  ];
  D.ANKLE_FAIL = 'Miss one: no jumps for 14 more days. Keep the med-ball throws and calf work, and retest on Day 42.';
  D.TEST_DAY = [
    { id: 'legpress', what: 'Leg press, one hard set of 8–10' },
    { id: 'rdl', what: 'Romanian deadlift, one hard set of 8–10' },
    { id: 'inclinedb', what: 'Incline dumbbell press, one hard set of 8–10' },
    { id: 'pulldown', what: 'Lat pulldown, one hard set of 8–10' },
    { id: 'vjump', what: 'Vertical jump, hands on hips, best of 3', unit: 'cm', rig: 'vjump' },
    { id: 'ljump', what: 'Standing long jump, stick the landing, best of 3', unit: 'cm', rig: 'longjump' },
    { id: 'sprint20', what: '20 m sprint, 2–3 min rest, average of 2', unit: 's', rig: 'sprint' },
    { id: 'shuttle', what: '5-10-5 shuttle, 2–3 min rest, average of 2', unit: 's', rig: 'shuttle' },
  ];
  D.TEST_DAY_NOTE = 'Rested, at least 48 hours after heavy leg work. Compare with your week 1 log. Estimated max uses weight and reps, tapered above 10 reps. Swim test on Day 79.';
  D.STOP = [
    ['Ankle 1–2 out of 10', 'During sets, and 1/10 or less the next morning: that’s fine. Hold your leg weights and jumps steady that week.'],
    ['Ankle 3 out of 10 or more', 'During sets or the next morning: stop jumps and split squats now. For 7 days do leg press with feet higher, leg curl and calf holds, then pass the ankle test again.'],
    ['See a physio or doctor', 'If you can’t take 4 steps, the bone hurts when pressed (back edge or tip of either ankle bone, the bump on the inner mid-foot, the base of the outer foot), it keeps giving way or locking, or it’s not better after 14 days.'],
    ['Shoulder', 'Sharp pinch lifting your arm between chest and head height, pain that wakes you, or soreness over 2/10 for 48 hours: pause freestyle and incline pressing for 7 days, keep rows, face pulls, backstroke and kick. Physio if it lasts past 14 days.'],
    ['Run down', 'Three or more lifts going backwards two sessions in a row, and your watch’s 7-day HRV is low or unbalanced: take 5 easy days, half the sets, same weights.'],
  ];

  /* fuel */
  D.MACROS = { kcal: 2597, p: 182, c: 340, f: 61 };
  D.RICE_STEP = { kcal: 150, p: 3, c: 32, f: 0 };
  D.MEALS = [
    { n: 1, time: '07:15', name: 'PB-oat whey shake', kcal: 590, p: 53, c: 79, f: 9, leu: 5.1, col: 'm1', how: 'Blender, 3 min',
      from8: { kcal: 620, p: 54, c: 82, f: 11 }, src: '1 dry pack + milk + banana',
      line: 'Fairlife 0% 250 mL, whey 31 g, oats 55 g, banana 118 g, PB&Me 12 g, chia 6 g (12 g from Day 8).',
      ing: [['Fairlife 0% skim milk', '250 mL'], ['Whey, 1 scoop', '31 g'], ['Rolled oats, dry', '55 g'], ['Banana, peeled', '118 g'], ['PB&Me powdered PB', '12 g'], ['Chia, Days 1–7', '6 g', 'd1'], ['Chia, from Day 8', '12 g', 'd8'], ['Ice', '4–6 cubes'], ['Cold water, optional', '0–150 mL'], ['Cinnamon or cardamom', 'a pinch']],
      steps: [
        ['Milk and oats first', 'Pour 250 mL Fairlife into the blender, add 55 g oats, blend 30 s until there’s no grit left.', 30],
        ['Add the rest', 'Banana, PB&Me, chia, 4–6 ice cubes and a pinch of cinnamon or cardamom. Whey goes in last, on top.'],
        ['Blend 15–20 s', 'Just until smooth. Longer whips air into the whey and makes it foamy.', 20],
        ['Adjust', 'Too thick: cold water, 50 mL at a time. Too thin: more ice, or use a frozen banana next time.'],
        ['Drink within 15 minutes', 'Oats and chia keep soaking up liquid and it turns into pudding.'],
        ['Rinse the jar straight away', 'Dried oats set like glue.'],
      ],
      extra: { title: 'On cook days: shake packs', steps: ['Fill 4 zip bags or jars, each with 55 g oats, 31 g whey, 12 g PB&Me and the chia. Mornings become: milk, banana, one pack, blend. About 90 seconds.', 'When bananas get spotty, peel, halve and freeze them in a bag. A frozen banana makes the shake thick and cold.'] },
      equip: 'Blender, scale, zip bags or jars for packs.',
      store: 'Dry packs: 2 weeks in the cupboard. A blended shake: 24 hours in the fridge, shake it before drinking.',
      timing: '07:15. If you’re not hungry yet, any time up to 09:30 still leaves 90 minutes before the gym.',
      tips: ['No spirulina. The app’s version adds 3 g, but most of its B12 is a form your body can’t use. Your B12 comes from Fairlife, cottage cheese, nutritional yeast and the supplement.',
        'Fibre ramp. 6 g chia in week 1 lets your gut adjust to the extra fibre from lentils, oats and seeds. Ground flax swaps 1:1 for chia.',
        'One scoop is 31 g for your whey. If a different tub’s scoop weighs more, weigh 31 g instead of trusting the scoop.'] },
    { n: 2, time: '13:00', name: 'Soya chunk masala bowl', kcal: 798, p: 39, c: 134, f: 12, leu: 2.8, col: 'm2', how: 'Batch, reheat 4 min', src: 'Lunch box',
      line: 'Soya chunks 50 g dry in masala, basmati 125 g dry, pepper and broccoli 150 g, oil 10 g.',
      amounts: [['Soya chunks, dry', '50 g', '200 g'], ['Basmati, dry', '125 g', '2 parts'], ['Onion', '60 g', '240 g'], ['Tomato', '50 g', '200 g'], ['Ginger + garlic', '10 g', '40 g'], ['Red pepper', '75 g', '300 g'], ['Broccoli', '75 g', '300 g'], ['Oil', '10 g', '40 g']],
      spices: '1 tsp cumin seeds, ½ tsp turmeric, 1½ tsp Kashmiri chili, 2 tsp ground coriander, 1½ tsp garam masala, 1½ tsp iodized salt, 1 tsp kasuri methi (optional).',
      steps: [
        ['Boil the soya', 'Bring 1.5 L water and ½ tsp salt to a rolling boil in the big pot. Add 200 g soya chunks and boil 10 min, until soft and swollen.', 600],
        ['Rinse and squeeze', 'Drain, throw the water away, rinse under cold water, then squeeze each handful hard, like a sponge. Halve any big chunks. This removes the beany taste and some of the sugars that cause gas.'],
        ['Brown the onions', 'Large pan, medium-high, 3 tbsp oil. Cumin seeds until they sizzle, about 30 s. Onions in and cook 7–8 min, stirring, until golden brown. Most of the flavour comes from this step.', 480],
        ['Aromatics', 'Ginger and garlic in, stir 1 min. Don’t let them burn.', 60],
        ['Tomatoes and spices', 'Tomatoes, turmeric, chili, coriander and salt in. Cook 6–8 min, mashing, until thick and the oil shows at the edges.', 420],
        ['Soya in', 'Add the squeezed soya and 150 mL water. Stir to coat and simmer 5 min until the masala clings.', 300],
        ['Veg in, briefly', 'Peppers and broccoli for 3–4 min only, still bright and crisp. They soften more when you reheat.', 210],
        ['Finish', 'Garam masala and kasuri methi, stir, taste for salt, heat off.'],
        ['Portion', 'Tare a big bowl, tip the masala in, divide the weight by 4. One portion over the 2 parts of rice in each lunch box. Lids off until the steam stops.'],
      ],
      daily: { title: 'Every day at 13:00', steps: ['Lid vented, microwave 3 min, stir, then 30–60 s more until it’s steaming hot all the way through. A squeeze of lemon on top.'] },
      equip: 'Big pot, colander, large pan or kadai, scale, 4 × 1,040 mL boxes.',
      store: 'Fridge, up to 4 days from cooking. Freezes for 1–2 months.',
      tips: ['Cheapest protein in the plan: 50 g of dry soya chunks gives 26 g protein.', 'Rubbery or bitter soya means it was boiled too briefly or not squeezed hard enough.',
        'Bored after Day 28? Keep the grams, change the spices: black pepper with extra garlic and a splash of soy sauce, fennel with black pepper and curry leaves, or 2 tsp chole masala instead of garam masala.'] },
    { n: 3, time: '15:45', name: 'Savory cottage cheese toast', kcal: 415, p: 41, c: 37, f: 13, leu: 3.5, col: 'm3', how: 'No cooking, 3 min', src: 'Made fresh',
      line: 'Silver Hills 2 slices (75 g), 1% cottage cheese 175 g, pumpkin seeds 18 g, nutritional yeast 5 g.',
      ing: [['Silver Hills Squirrelly', '2 slices, 75 g'], ['1% cottage cheese', '175 g'], ['Roasted pumpkin seeds', '18 g'], ['Nutritional yeast, fortified', '5 g (1 tbsp)'], ['Black pepper, chili flakes', 'to taste'], ['Cucumber, tomato, onion', 'free']],
      steps: [
        ['Toast the bread', 'Toaster, or air fryer at 200°C for 3–4 min, flipping at 2 min.', 210],
        ['Weigh the cottage cheese', 'Bowl on the scale, tare, 175 g in. Pour off any liquid sitting on top.'],
        ['Spread it', 'Over both slices.'],
        ['Top it', '18 g pumpkin seeds, 1 tbsp nutritional yeast, black pepper and chili flakes. Cucumber, tomato, red onion or coriander on top if you like; they’re free.'],
        ['Eat it open-faced', 'With a knife and fork if it’s loaded.'],
      ],
      extras: [
        { title: 'On swim days', steps: ['Drink 750 mL water with ¼ tsp iodized salt and a squeeze of lemon alongside, to replace the salt you sweat out in the pool.'] },
        { title: 'Once a week, if your seeds are raw', steps: ['Roast a week’s worth (130 g) in the air fryer at 160°C for 4–5 min, shaking once. Cool, then into a jar.'] },
        { title: 'Until your Skyr is used up', steps: ['Use 200 g Siggi’s 0% Skyr instead of the cottage cheese; the protein is about the same. Season it like labneh: salt, pepper, chili.'] },
      ],
      equip: 'Toaster or air fryer, scale, a bowl.',
      store: 'Make it fresh. Keep the bread in its bag, cottage cheese sealed in the fridge, seeds in a jar.',
      why: '41 g of protein between lunch and dinner without any cooking, on your busiest stretch of the day.',
      tips: ['Nutritional yeast is fortified with B12: one of your four B12 sources.', 'Cottage cheese is mostly casein, a slow-digesting protein, which helps carry you to dinner.', 'Weigh the cottage cheese, don’t eyeball it. 175 g looks small on two slices; that’s normal.'] },
    { n: 4, time: '18:00', name: 'Tofu-paneer tikka, dal and rice', kcal: 794, p: 49, c: 90, f: 27, leu: 4.0, col: 'm4', how: 'Batch + fresh veg, 12 min', src: 'Dinner box + 1 part rice + fresh veg',
      line: 'Tofu 90 g, low-fat paneer 65 g, red lentils 35 g dry, basmati 65 g dry, pepper and broccoli 150 g, oil 12 g.',
      amounts: [['Extra-firm tofu', '90 g', '360 g', 'Tikka'], ['Low-fat paneer', '65 g', '260 g'], ['0% Greek yogurt or Skyr', '35 g', '140 g'], ['Oil', '5 g', '20 g'],
        ['Red lentils, dry', '35 g', '140 g', 'Dal'], ['Water', '', '450 mL'], ['Oil', '3 g', '14 g'], ['Basmati, dry', '65 g', '1 part a day', 'Rice and veg'], ['Pepper + broccoli', '150 g', '600 g'], ['Oil, daily', '4 g', '1 tsp']],
      spices: 'Tikka: 1 tbsp ginger-garlic paste, 2 tsp Kashmiri chili, 1 tsp garam masala, 1 tsp ground cumin, ½ tsp turmeric, 1 tsp salt, juice of ½ lemon, 1 tsp kasuri methi. Dal: 1 tsp cumin seeds, 3 sliced garlic cloves, 1 dried red chili, ½ tsp turmeric, 1 tsp salt, a pinch of hing.',
      steps: [
        ['Press the tofu', '10 min, wrapped in a tea towel under a heavy pan. Cut tofu and paneer into 2 cm cubes.', 600],
        ['Marinate', 'In a bowl, mix the yogurt, oil, ginger-garlic, spices, salt and lemon juice. Fold the cubes in gently and leave at least 15 min.', 900],
        ['Air-fry', 'Preheat to 200°C for 3 min. Tofu in a single layer, 6 min. Add the paneer and cook 10 min more, shaking halfway, until the edges char. Two rounds if the basket is small; never pile them up.', 960],
        ['Dal in the Ninja', '5 min high pressure, 10 min natural release. Full steps in Rice and dal.'],
        ['Pack', 'Weigh the dal, divide by 4, spoon into the 4 small boxes, then ¼ of the tikka on top of each. The 4 dinner parts of rice go in the shared rice box.'],
      ],
      daily: { title: 'Every evening at 17:45', steps: ['Veg. Toss 150 g pepper and broccoli with 1 tsp oil and a pinch of salt. Air-fry at 200°C for 8–10 min, shaking once.',
        'Meanwhile, dinner box with the lid vented: microwave 2 min, stir, 30 s more. One part of rice on the plate with 1 tbsp water, covered, 1–1½ min.',
        'Plate it and squeeze lemon over the dal and veg. The vitamin C helps you absorb the iron in the lentils and tofu.'], timer: 540 },
      store: 'Dinner boxes and rice box: fridge, up to 4 days. Raw veg: zip bag, crisper drawer, 5 days.',
      tips: ['Paneer goes rubbery if overcooked. Pull it as soon as the edges brown.', 'Buy low-fat paneer (9 g fat or less per 100 g). Regular paneer adds about 80 kcal a plate.', 'Dal thickens in the fridge. Add 1–2 tbsp water before reheating.'] },
  ];
  D.SUPPS = {
    daily: [['Creatine 5 g', 'With any meal, no loading. About 1 kg of water in your muscles in month one; not fat.'], ['Vitamin B12 250 mcg', 'Or 1,000 mcg three times a week.'], ['Vitamin D', 'Webber K2+D3 plus 1,000 IU D3, Oct to Apr.']],
    finish: [['Magnesium bisglycinate 200 mg', 'With Meal 4.'], ['Vegan omega-3', 'One softgel a day.'], ['BioSteel packets', 'During swims. After that, water with ¼ tsp salt on sweaty days.']],
    stop: [['Vitamin C 1,000 mg', 'No benefit for you, and high doses raise kidney-stone risk in men.'], ['Spirulina', 'Including the 3 g in the app’s shake. Most of its B12 is a form your body can’t use.']],
  };
  D.WHY_ONE = [
    ['Habits', 'A daily behaviour took 66 days on average to turn automatic (Lally 2010). Same meals, same times gets you there fastest.'],
    ['Structure', 'Fixed meal plans plus grocery lists improved weight loss (Wing 1996).'],
    ['Hunger', 'The same food daily lowers how much you want of it (Epstein 2011). Still eat every planned gram.'],
    ['Check-ins', 'Identical intake means the scale trend is your body, not a recipe change.'],
  ];
  D.WHY_2600 = 'Four formulas put your maintenance at 2,900–3,280 kcal (about 3,080), and even the best one can miss by 10% for one person (Frankenfield 2005). Deficits near 500 kcal a day stopped muscle gain from lifting (Murphy & Koehler 2022). 2,600 averages a deficit near 480; 2,450 would average 630. Day 28 corrects the rest.';
  D.WHY_A = ['Lunch and dinner share one rice pot, one set of chopped veg and the same Indian spice box, so one 75-minute session covers both.', 'Soya chunks, lentils and tofu are the cheapest protein you have.', 'Every meal has 2.8–5 g leucine, the amino acid that switches on muscle building.', 'Your Rotation B food isn’t wasted: Shopping says what to do with it, and Fixes turns it into swaps for after Day 28.'];
  D.LOCKIN = 'In LockIn, stay on Rotation A and leave Deload Mode off.';

  /* kitchen */
  D.KIT = [
    ['Ninja HyperHeat 6.5 qt', 'Rice for both meals, then the dal, twice a week.', 'PRESSURE HIGH: rice 3 min, dal 5 min, then 10 min natural release. SEAR/SAUTÉ for the dal’s spices.'],
    ['Air fryer', 'Tikka on cook days; dinner veg every evening; toast if you have no toaster.', '200°C. Tikka 16 min (tofu 6, then paneer 10). Veg 8–10 min. Toast 3–4 min.'],
    ['Stove, big pot, large pan', 'Boiling soya chunks, then the masala.', 'Soya: rolling boil 10 min. Masala: medium-high, about 26 min.'],
    ['Blender', 'The morning shake.', 'Oats and milk 30 s, then everything else 15–20 s.'],
    ['Microwave', 'Reheating lunch and dinner.', 'Lid vented. Lunch 3–4 min, dinner box 2½ min, rice 1–1½ min.'],
    ['Kitchen scale (1 g)', 'Every portion, every day.', 'Put the bowl on, press tare, then add food.'],
    ['Small extras', 'Zip bags (veg, shake packs), masking tape and marker (dates), a clean tea towel (pressing tofu).', ''],
  ];
  D.NINJA_NOTES = ['The pot is ceramic nonstick: silicone or wooden tools only, no metal scrubbers.', 'There’s no rack in the box, so rice and dal cook one after the other. The cook-day plan is built around that.', 'Never fill past half with rice or lentils; both foam. The amounts here stay well under.'];
  D.BOXES = {
    top: [['Lunch', '2 parts rice + soya masala'], ['Lunch', '2 parts rice + soya masala'], ['Lunch', '2 parts rice + soya masala'], ['Lunch', '2 parts rice + soya masala'], ['Dinner rice', '4 parts, one per evening']],
    bot: [['Dinner', '¼ dal + ¼ tikka'], ['Dinner', '¼ dal + ¼ tikka'], ['Dinner', '¼ dal + ¼ tikka'], ['Dinner', '¼ dal + ¼ tikka'], ['Spare', 'Use it when one is in the wash']],
    bag: 'Zip bag: raw chopped pepper and broccoli for dinners (600 g), roasted fresh each evening, so it never goes soggy.',
    three: '3-day batch: 3 lunch boxes, the rice box with 3 parts, 3 dinner boxes.',
  };
  D.GYM_DAY_TIMES = [['04:00', 'Up. Weigh yourself after the bathroom.'], ['07:15', 'Meal 1: blend the shake (milk + banana + one dry pack).'], ['11:00', 'Leave for the gym or pool (10:45 on power-block days from week 5).'],
    ['13:00', 'Meal 2: lunch box in the microwave, 3–4 min.'], ['15:45', 'Meal 3: toast, cottage cheese, toppings.'], ['17:45', 'Veg into the air fryer; dinner box and rice into the microwave.'],
    ['18:00', 'Meal 4: plate it, lemon on top.'], ['18:30', 'Wash today’s boxes. Banana and a shake pack out for tomorrow.'], ['19:30', 'Bed.']];
  D.COOK_DAY_TIMES = [['08:00', 'First rest day of the week only: waist at the navel before food. Check the fridge.'], ['11:00', 'Cook, about 75 minutes.'], ['12:15', 'Everything cooling, then into the fridge within the hour.'],
    ['13:00', 'Meal 2 from the fresh batch.'], ['14:00', 'Walk to 8,500 steps.'], ['15:45', 'Meal 3, then the evening runs like a gym day.']];
  D.STARTER = 'Days 1 and 2 come before the first cook day. Make a 2-day starter batch the evening before Day 1 or at 08:00 on Day 1. It’s the same session at half size, about 60 minutes. From Day 3 the normal rhythm takes over.';
  D.BATCH_NOTE = 'Batch 1 (cooked on the first rest day of the week) feeds lunch and dinner for 4 days. Batch 2 (cooked on the second rest day) feeds that day and the first 2 days of the next week: 3 days. Nothing in the fridge is older than 4 days. Shop once a week, on the hard-swim day after the swim.';

  /* batch amounts: [4 days, 3 days, 2 days] */
  D.BATCH = [
    { g: 'Rice pot, for lunch and dinner', rows: [['Basmati rice, dry', 'rice'], ['Water', 'water'], ['Salt', ['1 tsp', '¾ tsp', '½ tsp']]] },
    { g: 'Meal 2: soya chunk masala', rows: [['Soya chunks, dry', [200, 150, 100], 'g'], ['Onion', [240, 180, 120], 'g'], ['Tomato', [200, 150, 100], 'g'], ['Ginger + garlic', [40, 30, 20], 'g'], ['Red pepper + broccoli', [600, 450, 300], 'g'], ['Oil', ['40 g (3 tbsp)', '30 g', '20 g']]] },
    { g: 'Meal 4: tikka, dal and dinner veg', rows: [['Extra-firm tofu', [360, 270, 180], 'g'], ['Low-fat paneer', [260, 195, 130], 'g'], ['0% Greek yogurt or Skyr', [140, 105, 70], 'g'], ['Oil for the marinade', ['20 g (1½ tbsp)', '15 g', '10 g']],
      ['Red lentils, dry', [140, 105, 70], 'g'], ['Water for the dal', [450, 350, 300], 'mL'], ['Oil for the dal', ['14 g (1 tbsp)', '10 g', '7 g']], ['Pepper + broccoli, raw, bagged', [600, 450, 300], 'g']] },
    { g: 'Meal 1: dry shake packs', rows: [['Packs (oats 55 g, whey 31 g, PB&Me 12 g, chia 6–12 g)', [4, 3, 2], '']] },
  ];
  D.RICE_BASE = [750, 560, 375];
  D.RICE_PER_LVL = [160, 120, 80];
  D.PREP = ['Scale on the counter, a big bowl next to it.', 'All 10 boxes washed, dry and open.', 'Masking tape and a marker.', 'Ninja pot in, lid’s sealing ring seated, valve free.', 'Air fryer basket clean, crisper plate in.',
    'Spice boxes out: cumin seeds, ground cumin, turmeric, Kashmiri chili, coriander, garam masala, salt, kasuri methi, hing, dried red chilies.', 'Ginger-garlic: paste from a jar is fine (1 tbsp = about 15 g).', 'Phone timer ready for the soya (10 min) and the paneer (10 min). This app has both.'];
  D.WEIGHTS_TO_KNOW = '1 tbsp oil = about 14 g. 1 tsp = about 4.5 g. A medium onion is about 120 g, a Roma tomato about 80 g, a red pepper about 150 g, a broccoli crown about 300 g.';
  D.LABELS = 'Write the day it was cooked, like “D3”. Eat in order, oldest first. Anything still there on day 4 after cooking gets eaten that day or frozen.';

  /* cook day, minute by minute: {at} = minutes; {x} template keys come from the batch size */
  D.COOK_STEPS = [
    { at: 0, txt: 'Rinse {rice} g rice 3 times, drain. Into the Ninja with {water} mL water and {salt} salt. Lid on, valve SEAL, PRESSURE HIGH 3 min, start.', lane: 'ninja', col: 'rice', timer: { label: 'Rice pressure, 3 min HIGH (after 10–15 min to build)', secs: 180 } },
    { at: 4, txt: 'Big pot: 1.5 L water and ½ tsp salt on high. Wrap the tofu in a tea towel under a heavy pan.', col: 'm2' },
    { at: 6, txt: 'Chop {onionTxt} fine, {tomatoTxt}, ginger and garlic.', col: 'm2' },
    { at: 12, txt: 'Soya chunks ({soya} g) into the boiling water, 10 min timer.', col: 'm2', timer: { label: 'Soya boil', secs: 600 } },
    { at: 14, txt: 'Cube tofu and paneer (2 cm). Stir the marinade together, fold the cubes in, set aside.', col: 'm4' },
    { at: 18, txt: 'Chop {vegAll} pepper and broccoli. Half for the masala, half into a zip bag with a paper towel for dinners.', col: 'm2' },
    { at: 22, txt: 'Drain the soya, rinse cold, squeeze dry by the handful.', col: 'm2' },
    { at: 25, txt: 'Masala on: {oil} oil, cumin, onions 8 min, ginger-garlic 1 min, tomatoes and spices 7 min.', col: 'm2', timer: { label: 'Onions', secs: 480 } },
    { at: 26, txt: 'Air fryer to 200°C, 3 min. Tofu in one layer, 6 min.', col: 'm4', timer: { label: 'Tofu', secs: 360 } },
    { at: 30, txt: 'Rice: the 10-minute natural release is over. Valve to VENT, fluff, weigh and portion the rice (parts calculator below). Lids off. Rinse the pot.', col: 'rice', parts: true },
    { at: 34, txt: 'Ninja on SEAR/SAUTÉ: dal spices, then lentils ({lentils} g) and water ({dalWater} mL). Scrape the bottom. SEAL, PRESSURE HIGH 5 min.', col: 'm4', timer: { label: 'Dal pressure, 5 min HIGH', secs: 300 } },
    { at: 35, txt: 'Paneer into the air fryer with the tofu, 10 min, shake at 0:40.', col: 'm4', timer: { label: 'Paneer', secs: 600 } },
    { at: 42, txt: 'Soya and 150 mL water into the masala, 5 min. Veg in, 4 min. Garam masala, heat off.', col: 'm2', timer: { label: 'Soya in masala', secs: 300 } },
    { at: 45, txt: 'Tikka out onto a plate to cool. Second round now if your basket was full.', col: 'm4' },
    { at: 51, txt: 'Weigh the masala, divide by {days}, one portion into each lunch box.', col: 'm2', divide: 'masala' },
    { at: 63, txt: 'Dal: valve to VENT, open, whisk. Divide by {days} into the small boxes, tikka on top.', col: 'm4', divide: 'dal' },
    { at: 68, txt: 'Make {days} shake packs. Tape the cook day on each lid. Into the fridge once the steam stops.', col: 'm1' },
  ];
  D.GANTT = {
    you: [[0, 4, 'Rice in', 'rice'], [6, 12, 'Chop aromatics', 'm2'], [14, 18, 'Tikka mix', 'm4'], [18, 22, 'Chop veg', 'm2'], [22, 25, 'Soya', 'm2'], [30, 34, 'Rice out', 'rice'], [34, 35, 'Dal in', 'm4'], [35, 51, 'Stir masala, shake basket', 'm2'], [51, 56, 'Pack lunches', 'm2'], [56, 63, 'Wash up', 'prep'], [63, 68, 'Pack dinners', 'm4'], [68, 75, 'Packs, fridge', 'm1']],
    ninja: [[4, 30, 'Rice: pressure 3 min, release 10', 'rice'], [34, 36, 'Sauté', 'm4'], [36, 63, 'Dal: pressure 5 min, release 10', 'm4']],
    stove: [[4, 12, 'Water to boil', 'm2'], [12, 22, 'Soya 10 min', 'm2'], [25, 51, 'Masala', 'm2']],
    fryer: [[26, 45, 'Tikka: tofu 6, + paneer 10', 'm4'], [45, 56, '2nd round, if needed', 'm4']],
  };
  D.BATCH_TXT = [
    { rice: 750, water: 1150, salt: '1 tsp', onionTxt: '240 g onion (about 2)', tomatoTxt: '200 g tomato (2–3)', soya: 200, vegAll: '1.2 kg', oil: '3 tbsp', lentils: 140, dalWater: 450, days: 4 },
    { rice: 560, water: 860, salt: '¾ tsp', onionTxt: '180 g onion (1½)', tomatoTxt: '150 g tomato (about 2)', soya: 150, vegAll: '900 g', oil: '2 tbsp', lentils: 105, dalWater: 350, days: 3 },
    { rice: 375, water: 575, salt: '½ tsp', onionTxt: '120 g onion (1)', tomatoTxt: '100 g tomato (1–2)', soya: 100, vegAll: '600 g', oil: '1½ tbsp', lentils: 70, dalWater: 300, days: 2 },
  ];

  D.RICE_STEPS = ['Rinse 3 times in a bowl, swirling, until the water is only slightly cloudy. Drain 2 min.', 'Into the pot with the water and salt. Level it and push any grains off the sides into the water.', 'Lid on, pressure valve to SEAL.',
    'PRESSURE, HIGH, 3 minutes, then start. It takes 10–15 min to build pressure before the 3 minutes count down; that’s normal.', 'When it beeps, do nothing for 10 minutes. This natural release finishes the cooking.', 'Valve to VENT, wait until the pin drops, then open.', 'Fluff with a silicone or wooden spatula.'];
  D.DAL_STEPS = ['Rinse the lentils in a sieve until the water runs mostly clear.', 'SEAR/SAUTÉ: 1 tbsp oil, cumin seeds 30 s, then the garlic and dried chili 30 s.', 'Stop the sauté. Add lentils, water, turmeric, salt and hing.',
    'Scrape the bottom clean with the spatula. Stuck bits are what cause a burn or overheat warning.', 'Lid on, SEAL, PRESSURE HIGH 5 minutes, start.', 'Natural release 10 minutes. Red lentils foam, so don’t vent early.', 'Valve to VENT, open, whisk until smooth. Lemon goes on at the table, not in storage.'];
  D.DAL_TABLE = [['4 days', '140 g + 450 mL'], ['3 days', '105 g + 350 mL'], ['2 days (starter)', '70 g + 300 mL (don’t go lower)']];
  D.PARTS_TXT = 'Tare a big bowl, tip all the rice in, read the weight. 1 part = total ÷ 12 (4 days), ÷ 9 (3 days) or ÷ 6 (2 days). Each lunch box gets 2 parts; the dinner rice box gets 1 part per day. Cooked weight changes with water and steam, but this way every lunch holds 125 g of dry rice and every dinner about 63 g, whatever the pot weighed.';
  D.NINJA_WRONG = [['Foam spits from the valve', 'Turn it back to SEAL, wait 2 minutes, try again.'], ['Burn or overheat warning', 'Cancel, let the pressure out, scrape the bottom, add 50 mL water, start again.'], ['Fill level', 'Never fill past half with rice or lentils.'], ['After dal days', 'Wash the lid’s silicone ring and check the valve is clear. Lentil foam gets everywhere.'], ['Texture', 'Too soft? 100 mL less water next time. Too firm? 100 mL more.']];

  D.STORAGE = [
    ['Cool fast', 'Everything into the fridge within 2 hours of cooking, rice within 1 hour. Portion it hot into the open boxes; spread out, it cools quickly. Lids on once the steam stops.'],
    ['Fridge temperature', '4°C or colder. Don’t pack the fridge tight; cold air has to move around the boxes.'],
    ['How long', 'Eat or freeze leftovers within 4 days (Health Canada). Batch 1’s last box is eaten about 3½ days after cooking, batch 2’s about 2½.'],
    ['Labels', 'Cook day on every lid (“D3”). Oldest first.'],
    ['Reheating', 'Once only, until steaming hot all the way through: 74°C. Stir halfway. Don’t reheat the same food twice.'],
    ['Microwave', 'Only boxes marked microwave-safe, lid off or vented.'],
    ['Plans change', 'Eating out or skipping a meal? Freeze that box before day 4. Thaw overnight in the fridge, eat within 24 hours, reheat until steaming.'],
    ['Opened tofu', 'Covered with fresh water in a box, water changed daily, used within 3 days. Easiest: open it only on cook day, straight into the marinade.'],
    ['Paneer, cottage cheese, Skyr', 'Follow the “use within X days of opening” on the pack.'],
    ['Rice, extra care', 'Rice can carry spores that survive cooking and make toxins if it sits warm. Cool fast, keep cold, reheat once.'],
    ['When unsure', 'If in doubt, throw it out. Toxins in rice don’t change the smell or taste.'],
  ];
  D.REHEAT = [['Lunch box (1,040 mL)', '3 min, stir, 30–60 s'], ['Dinner box (400 mL)', '2 min, stir, 30 s'], ['1 part of rice', '1–1½ min with 1 tbsp water, covered'], ['From frozen', 'Thaw overnight in the fridge first']];
  D.FREEZER = ['Lunch and dinner boxes keep 1–2 months.', 'Unopened tempeh and seitan freeze well; that’s what to do with yours now.', 'Frozen edamame and berries stay frozen.', 'Rice freezes too; it comes back slightly softer.'];

  D.SHOP_WEEK = [
    ['milk', 'Fairlife 0% skim milk', '1.75 L', '2 × 1.5 L bottles'], ['banana', 'Bananas', '7', 'freeze any that go spotty'], ['cottage', '1% cottage cheese', '1.25 kg', '750 g + 500 g tubs'],
    ['tofu', 'Extra-firm tofu', '630 g', '2 × 350 g blocks'], ['paneer', 'Low-fat paneer', '455 g', '9 g fat or less per 100 g'], ['yogurt', '0% Greek yogurt or Skyr', '245 g', 'for the tikka marinade'],
    ['bread', 'Silver Hills Squirrelly', '1 loaf', '14 slices a week'], ['pepper', 'Red peppers', '6–7', 'about 1 kg'], ['broccoli', 'Broccoli', '3 crowns', 'about 1 kg'], ['onion', 'Onions', '500 g', 'a 3 lb bag lasts 2–3 weeks'],
    ['tomato', 'Roma tomatoes', '4–5', 'about 350 g'], ['gg', 'Ginger, garlic', '1 knob, 1 bulb', 'or a jar of paste'], ['lemon', 'Lemons', '3–4', ''],
  ];
  D.SHOP_PANTRY = [
    ['rice', 'Basmati rice', '1.3 kg a week', '4 kg bag lasts 3 weeks'], ['soya', 'Soya chunks', '350 g a week', ''], ['lentil', 'Red lentils', '245 g a week', '2 kg lasts 8 weeks'], ['oats', 'Rolled oats', '385 g a week', '1 kg lasts 2½ weeks'],
    ['whey', 'Whey', '217 g a week', '2 lb tub lasts 4 weeks'], ['pbme', 'PB&Me', '84 g a week', ''], ['chia', 'Chia (or ground flax)', '42–84 g a week', ''], ['pumpkin', 'Pumpkin seeds', '126 g a week', '400 g lasts 3 weeks'],
    ['nyeast', 'Nutritional yeast, fortified', '35 g a week', ''], ['oil', 'Cooking oil', '170 mL a week', ''], ['spice', 'Spices', '', 'cumin seeds, ground cumin, turmeric, Kashmiri chili, coriander, garam masala, kasuri methi, hing, dried red chilies, black pepper, chili flakes, iodized salt'],
  ];
  D.ROTATION_B = [['Siggi’s Skyr', 'It’s your tikka marinade, and 200 g replaces the cottage cheese on toast until it’s gone.'], ['Tempeh and seitan', 'Freeze them today, unopened. They’re your swaps after Day 28.'], ['Frozen edamame and berries', 'Stay in the freezer.'], ['Ground flax', 'Swaps 1:1 for chia in the shake.'], ['Honey and natural peanut butter', 'Keep for later swaps.'], ['Kirkland 0% Greek yogurt', 'Same job as the Skyr.']];
  D.FIXES = [
    ['Rice mushy', '100 mL less water next time. Let the natural release run exactly 10 minutes, then vent.'], ['Rice hard or crunchy', '100 mL more water. Level the rice so no grains sit above the water.'],
    ['Burn or overheat warning', 'Cancel, release, scrape the bottom, add 50 mL water, restart. Always scrape after the dal spices.'], ['Soya rubbery or bitter', 'Boil the full 10 minutes, rinse, squeeze harder.'],
    ['Tofu soggy', 'Press 10 minutes, preheat the air fryer, single layer, more space.'], ['Paneer rubbery', 'Overcooked. Cut its time to 8 minutes.'],
    ['Bloated in week 1', 'Common with more fibre and lentils. Keep chia at 6 g another week, squeeze the soya well, keep the hing in the dal.'], ['Missed a cook day', 'Do a 2-day batch the next free morning. Never keep a box past day 4.'],
    ['Ate out for a meal', 'Freeze that meal’s box. Get back on the menu at the next meal; no making up.'],
  ];
  D.BORED = [['Soya masala', 'Black pepper and garlic; fennel, black pepper and curry leaves; or chole masala.'], ['Tikka', 'Tandoori masala; mint-coriander chutney in the yogurt; or achari (fennel, mustard and nigella seeds).'], ['Dal', 'Stir in a handful of spinach; or just cumin and garlic with extra lemon.'], ['Shake', 'Cardamom and cinnamon, 1 tsp unsweetened cocoa, or a shot of instant coffee.']];
  D.BIG_SWAP = 'Your app’s Rotation B day is built to the same calories and protein, and uses the tempeh, seitan, edamame and berries in your freezer. After Day 28 you can run it for a whole week at a time. Never mix meals from A and B on the same day, and keep any switch for at least a week so the check-ins stay readable.';

  /* check-ins */
  D.CHECK_RULES = [
    ['Day 14', 'Scale flat, or even up 0.2–1.5 kg', 'Normal: creatine water and new-lifter swelling. Change nothing, even though LockIn offers its Cut Toggle at Day 14.'],
    ['Days 28, 42, 56, 70', 'Losing under 0.25 kg a week, and waist not moving', 'First check you’re weighing oil and seeds. Still stuck: Cut Toggle, 40 g less dry rice a day (−150 kcal). Cook 590 g rice per 4-day batch instead of 750.'],
    ['', 'Losing over 0.60 kg a week, or lifts down 5% or more', 'Fuel Boost, 40 g more dry rice a day (+150 kcal). Cook 910 g rice per 4-day batch.'],
    ['', 'Anything in between', 'Change nothing.'],
    ['Finish line', 'Waist 5 cm under your Day 1 waist, or the 7-day average at 86.0 kg, whichever comes first', 'Cut done. Add about 110 g dry rice a day (+400 kcal) for 14 days, then another 55 g (+200) for slow muscle gain.'],
  ];
  D.CHECK_HOW = 'Weigh every morning after the bathroom and use the 7-day average. Measure your waist at the navel once a week, average of 3 readings. Photos every second week. Ignore watch calories, sleep stages and smart-scale body fat.';
  D.FINISH = { kg: 86.0, waistDrop: 5 };
  D.CHANGES = ['Day 1 starts on Dec 7 with Gym A, and days are numbered instead of named.', 'Gym B no. 2 is an incline machine press, for more upper-chest work.', 'Two easy jogs in week 6 before any sprinting, to test the ankle.',
    'Check-in range tightened to 0.25–0.60 kg a week (was 0.15–0.75).', 'Finish line is your waist, since creatine keeps the scale about 1 kg higher.', 'One fixed menu at about 2,600 kcal (your app’s Rotation A) instead of Gemini’s 2,450 menu.', 'Leave 15 min earlier on power-block days; those sessions run 65–70 min.'];

  /* gamification */
  D.LEVELS = [[20, 0], [30, 120], [40, 300], [50, 550], [60, 850], [70, 1200], [80, 1600], [90, 2050], [100, 2550], [110, 3100], [120, 3700], [140, 4350], [160, 5050], [180, 5800], [200, 6600]];
  D.XP = { weigh: 5, m1: 5, m2: 5, m3: 5, m4: 5, supp: 5, steps: 5, mob: 5, bed: 5, waist: 5, photo: 5, gym: 30, swim: 25, cook: 30, test: 40, check: 20, pr: 10, swimtest: 20, ankletest: 20 };
  D.BADGES = [
    { id: 'day1', mark: '1', name: 'Day One', how: 'Finish your first gym session.' },
    { id: 'week', mark: '5', name: 'Week Warrior', how: 'All five sessions in one week.' },
    { id: 'streak7', mark: '7', name: 'Seven Straight', how: 'A 7-day streak of locked-in days.' },
    { id: 'streak14', mark: '14', name: 'Fortnight', how: 'A 14-day streak.' },
    { id: 'lane', mark: '400', name: 'Lane Line', how: 'Log your first swim test.' },
    { id: 'cleared', mark: '9 cm', name: 'Cleared', how: 'Pass the ankle test.' },
    { id: 'batch', mark: '5×', name: 'Batch Boss', how: 'Finish 5 cook days.' },
    { id: 'meals', mark: '100', name: 'Meal Machine', how: 'Log 100 meals.' },
    { id: 'pr', mark: '10', name: 'PR Hunter', how: 'Set 10 personal records.' },
    { id: 'check', mark: '3', name: 'Check Mate', how: 'Complete 3 check-ins.' },
    { id: 'swimmer', mark: '12', name: 'Swimmer', how: 'Finish 12 swims.' },
    { id: 'early', mark: '19:30', name: 'Early Bird', how: 'In bed by 19:30 for 7 days in a row.' },
    { id: 'auto', mark: '66', name: 'Automatic', how: '66 locked-in days. The habit number.' },
    { id: 'iron', mark: '30', name: 'Iron 36', how: 'Finish 30 gym sessions.' },
    { id: 'finish', mark: '86', name: 'Finish Line', how: 'Waist down 5 cm or a 7-day average at 86.0 kg.' },
    { id: 'd84', mark: '84', name: '84', how: 'Reach Day 84.' },
  ];

  G.PLAN = D;
})(window);
