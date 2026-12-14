# Clean Dark Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every Plates 84 screen in one clean dark style. The app gets four tabs, a Today screen that follows the clock, a workout on one scrolling screen, and far less text. Every feature, safety gate and saved-data format stays.

**Architecture:**
- The plan (`web/data.js`) and the rules (`web/engine.js`) are not touched.
- The screen code is rewritten per tab into focused files (`ui-today.js`, `ui-train.js`, `ui-food.js`, `ui-progress.js`), on top of a rewritten stylesheet.
- `ui-core.js` keeps the machinery for rendering, sheets, overlays and the ticker. It gains a snackbar with Undo, swipe-to-tick, and `<details>` sections that remember whether they are open.
- `ui-flows.js` keeps the full-screen flows, with the paged gym player turned into one scrolling list.
- A headless-Chrome harness runs checks inside the page from the command line.

**Tech Stack:**
- Plain HTML, CSS and JavaScript, built into one file by `tools/build.py`.
- Node runs the engine tests.
- `chrome-headless-shell` runs the UI checks and screenshots. It is already on this Mac in `~/Library/Caches/ms-playwright`.
- No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-14-clean-dark-redesign-design.md`

## Global Constraints

**Project rules**
- Offline only. No new permissions, network calls, CDN links or dependencies (AGENTS.md).
- `web/engine.js` and `web/data.js` stay unchanged.
- `tools/check.sh` ends with `ALL OK` after every task.
- Every safety gate stays: ankle test and 7-day hold, shoulder hold, jog gate for sprints, stop rules, easy days.
- The saved-data format does not change, and old backups still load.

**Visual tokens**
- Surfaces: `--bg #0B0E13`, `--s1 #13171E`, `--s2 #1B2029`, `--s3 #252B36`.
- Lines: `--line rgba(255,255,255,.07)`, `--line2 rgba(255,255,255,.12)`.
- Text: `--tx #F3F5F8`, `--tx2 #BAC2CE`, `--mu #8C96A6`.
- Action colour: `--acc #F5C518`, with `--on-acc #0B0E13` for the text on it.
- Plate colours: red `#E0483A`, blue `#3A78E6`, yellow `#F5C518`, green `#1F9D58`, white `#ECEFF3`.
- Status colours: ok `#34C77B`, bad `#F0544A`.
- Type sizes: 12, 14, 16, 20, 28 and 40 px. 64 px is allowed only for countdown timers.
- Text font: `system-ui, Roboto, "Segoe UI", sans-serif`. Anton (embedded) is used for numbers and titles.
- Corner radii: 10, 14, 20, 24 px and pill. Spacing: 4, 8, 12, 16, 24, 32 px. Touch targets are at least 44 px.
- Primary buttons are always the action yellow. Session colours appear only on plate badges, dots and thin accents (`--sc`).

**Working rules**
- Do not delete files. A file that is no longer used moves under `archive/` with `git mv`.
- Branch `redesign/clean-dark`. One commit per task, using the repo's local git identity. Nothing is pushed.

## Review Focus

1. **Drag direction.** A mostly vertical drag over checklist rows (|dy| > |dx|/2) scrolls the page and never ticks a row. Tested in Task 3.
2. **Focus during typing.** The 250 ms ticker and the rest timer never re-render under a focused input, so the phone keyboard stays open on Today and in the workout. Tested in Tasks 3 and 4.
3. **Days outside the plan.** Before Day 1, after Day 84, and at the edges (Day 1 and Day 84), screens render without errors and never offer ticks for days that do not exist. Tested in Tasks 3 and 6.
4. **Android back button.** The order is: picker, then sheet over an overlay, then rest timer, then overlay, then sheet, then plan view, then Today. Tested in Tasks 3 and 4.
5. **Narrow phones.** At 320 px wide, no tab or sub-tab scrolls sideways. Tested in Task 9.

## Files

| File | Responsibility |
|---|---|
| `tools/ui_check.py` (new) | Builds `dist/ui-test.html`, runs headless Chrome with `--dump-dom`, prints the results, exits 1 on any failure |
| `tools/ui_shots.py` (new) | Screenshots named scenarios to `shots/v2/<name>.png` (git-ignored) |
| `test/ui.check.js` (new) | In-page checks (`window.UICHECK`) and screenshot setups (`window.UISHOT`) |
| `web/app.css` | Rewritten design system plus styles for each screen |
| `web/ui-core.js` | Rendering, nav, sheets, overlays, snackbar, ticker, events, swipe-to-tick, remembered details, line chart |
| `web/ui-today.js` (new) | Today, the plan view, the day/week/row sheets, day actions |
| `web/ui-train.js` (new) | Train tab, plus the exercise, move, plate calculator and workout-history sheets |
| `web/ui-food.js` (new) | Food tab and its sheets |
| `web/ui-progress.js` (new) | Progress tab, plus settings, check-in, ankle test, swim test and timers sheets, and backup |
| `web/ui-flows.js` | Onboarding, the one-scroll workout, swim, cook mode, mobility, test day |
| `web/ui-views.js` | Emptied task by task, then archived in Task 7 |

**Build order** in `tools/build.py`: `data, rig, body, engine, ui-core, ui-views (until Task 7), ui-today, ui-train, ui-food, ui-progress, ui-flows`.

Each new file is added to the order in the task that creates it.

---

### Task 1: UI check harness

**Files:**
- Create: `tools/ui_check.py`, `tools/ui_shots.py`, `test/ui.check.js`
- Modify: `tools/check.sh`

**Interfaces:**
- Produces:
  - `python3 tools/ui_check.py [--only SECTION] [--width 393] [--height 817]`. It prints `UI checks: <p> passed, <f> failed`, then one line per failure, then any page errors. It exits 1 on a failure, on a page error, or when no result is found.
  - `python3 tools/ui_shots.py [NAME ...]`. It writes `shots/v2/NAME.png` at 393 × 817, for every scenario when no name is given.
  - In the page: `window.UICHECK(only) -> {pass: number, fails: string[]}` and `window.UISHOT[name]() -> void`, which sets up the screen to capture.
  - Helpers inside `test/ui.check.js`, for the checks to use:
    - Registration and state: `t(section, name, fn)`, `setToday(n, ticks)`, `fresh()`.
    - DOM access: `q(sel, root)`, `qa(sel, root)`, `tap(el)`.
    - Gestures: `swipe(el, dx, dy)`, which sends touchstart, touchmove and touchend through the real event path.
    - Finders: `gymDay()`, the first gym day from Day 30 on that is not test day, so the fixture's history feeds its weights.
    - A check passes when `fn()` returns `true`. Any other value is reported as the failure detail.
- Harness page: `dist/index.html` with three additions:
  - Right after `<body>`, a script that records `error` events and `console.error` calls into `window.__errs`.
  - Before `</body>`: `window.FIX30 = <test/state30.json>`, the `test/stress.js` source wrapped as `window.STRESS = function () { return <source> }`, then `test/ui.check.js`.
  - A runner that waits 300 ms after `load`. It reads `#only=` / `#shot=` from the hash, runs `STRESS()` (in section `stress`) and `UICHECK(only)`, and writes `JSON.stringify({pass, fails, errs})` into `<pre id="uitest">`.
- Chrome lookup order:
  1. `$CHROME_PATH`.
  2. The newest `~/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-*/chrome-headless-shell`.
  3. `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`.
  4. `chromium` / `google-chrome` on `PATH`.
  5. If none is found, print `UI checks skipped: no Chrome found` and exit 0.
- Chrome flags: `--headless --disable-gpu --no-sandbox --allow-file-access-from-files --virtual-time-budget=30000 --window-size=W,H`, plus `--dump-dom` (checks) or `--screenshot=PATH --hide-scrollbars` (shots).

- [ ] **Step 1:** Write `test/ui.check.js` with the helpers and one section, `harness`:
  ```js
  t('harness', 'app booted', () => !!window.U && !!window.ENG && q('#nav').children.length > 0);
  t('harness', 'fixture loads as day 30', () => { setToday(30); return ENG.todayN() === 30 || ENG.todayN(); });
  ```
  `setToday(n, ticks)` works like this:
  1. It deep-copies `FIX30`.
  2. It sets `start` to the local date `n - 1` days ago, using `ENG.iso`.
  3. It deletes `log[n]`, `checkins[n]`, every `hist` record with `d === n`, and all timers, so today starts clean.
  4. It applies `ticks`, an object of chk keys, then calls `ENG.replace` and closes any sheet or overlay.
  5. It sets `U.dayN = null; U.tab = 'today'; U.render()`.
- [ ] **Step 2:** Write `tools/ui_check.py` and `tools/ui_shots.py` as specified above. Shots use the same page with `#shot=NAME`; the runner calls `UISHOT[NAME]()` and writes nothing else.
- [ ] **Step 3:** Run `python3 tools/build.py && python3 tools/ui_check.py`. Expected: `UI checks: 3 passed, 0 failed` (2 harness checks + stress) and exit 0.
- [ ] **Step 4:** Add a temporary `t('harness','fails on purpose',()=>'nope')`. Run the checks and confirm exit 1 with `harness: fails on purpose: nope` printed. Then remove the temporary check.
- [ ] **Step 5:** Add one line to `tools/check.sh` after the engine tests: `python3 tools/ui_check.py`. Run `tools/check.sh` and expect `check passed`.
- [ ] **Step 6:** Commit: `git add tools/ui_check.py tools/ui_shots.py test/ui.check.js tools/check.sh && git commit -m "Add a headless Chrome UI check harness"`.

### Task 2: Style system, fonts, four-tab shell, snackbar

**Files:**
- Modify: `web/app.css` (full rewrite), `web/rig.css` (SVG label font → `var(--fb)`), `web/shell.html`, `web/ui-core.js`, `web/ui-views.js` (tab renames only), `fonts/fonts.css`, `tools/fonts.py`, `test/stress.js`, `test/ui.check.js`
- Move: `fonts/FiraSans-*.woff2` → `archive/fonts/` (`git mv`)

**`web/shell.html`:**
- `#toast` becomes `<div id="snack" role="status" aria-live="polite"><span class="sn-t"></span><button class="sn-a hide" data-a="snackAct"></button></div>`.
- `theme-color` becomes `#0B0E13`.

**Interfaces:**
- Produces, in `web/ui-core.js`:
  - `U.tab`: `'today' | 'plan' | 'train' | 'food' | 'progress'`.
  - `U.sub`: `{ food: 'today', progress: 'workouts' }`.
  - `U.renderNav()`: draws four `#nav button[data-a="tab"][data-v]` (today, train, food, progress). The active one gets `.on` and `aria-current="page"`. The plan view highlights `today`.
  - `U.ACC`: the new plate colours. `U.accStyle(col) -> '--sc:<hex>;--sc-tx:<hex>'`. `--acc` is never set per session.
  - `U.snack(msg, opt)`, where `opt = {action, run, ms}`:
    - Default duration is 2600 ms; with an action, 4000 ms.
    - A new snack with an action replaces the one showing.
    - A plain message waits until an action snack ends.
    - `U.A.snackAct` runs `run` once and hides the snack.
    - `U.toast(msg)` is now just `U.snack(msg)`.
  - `U.open`, a map of key to boolean. `U.det(key, title, body, sub) -> '<details class="dt" data-k=key[ open]><summary>…</summary><div class="dt-b">body</div></details>'`. A document capture listener for `toggle` stores `U.open[key]`.
  - `U.rig(id, col, cls, fps, still)`: when `still` is true it adds `data-still="1"`, and `U.mountRigs` then mounts with `{play: false}`.
  - `U.OV[name].after?(o, root)`: called at the end of `U.renderOv`.
  - Icons `U.I.today, train, food, progress, gear, info, cal, search, back`. The old `plan`, `fuel` and `me` icons are removed.
- Renames in `web/ui-views.js` until those tabs are rebuilt:
  - `U.V.fuel` → `U.V.food`, `U.V.me` → `U.V.progress`.
  - `U.sub.fuel` → `U.sub.food`, `U.A.goFuel` → `U.A.goFood`.
  - The old Today day row gets `<button class="link" data-a="openPlan">All 84 days</button>`, and `U.A.openPlan()` sets `U.tab = 'plan'` and renders.
- Styles:
  - Existing class names keep their meaning and take the new look. This covers `btn` (`pri sm xs ghost danger wide`), `chk`, `chipb`, `seg`, `toggle`, `inp`, `li`, `note`, `banner`, `kv`, `table.t`, `steps`, `bul`, `pl`, `stat`, `chart`, `empty`, the sheet and overlay classes, `rest`, the `st-*` set table, `pin`, the gantt and boxes, `macros`, `lvl`, `badges` and `cal`/`cp`.
  - New utilities:
    - Text sizes: `.xs` 12, `.sm` 14, `.md` 16, `.h2` 20/600, `.d28` and `.d40` (Anton).
    - Controls: `.ib` (a 44 px icon button), `.link` (a yellow text button).
    - Containers and headers: `.card` (s1, radius 20), `.top` (a tab header with a large Anton 28 title and an optional `.ib`), `.dt` (details).
  - `.chk.on` is always `--ok`. `.btn.pri` is always the action yellow.

- [ ] **Step 1:** Add section `shell` to `test/ui.check.js`:
  ```js
  t('shell', 'four tabs', () => { U.tab = 'today'; U.render(); const v = qa('#nav button').map(b => b.dataset.v).join(); return v === 'today,train,food,progress' || v; });
  t('shell', 'every view renders', () => ['today', 'plan', 'train', 'food', 'progress'].every(v => { U.tab = v; U.render(); return q('#main').textContent.length > 50; }));
  t('shell', 'plan highlights Today', () => { U.tab = 'plan'; U.render(); return q('#nav .on').dataset.v === 'today'; });
  t('shell', 'snack runs Undo once', () => { let r = 0; U.snack('Meal 2 ticked', { action: 'Undo', run: () => r++ }); const b = q('#snack .sn-a'); tap(b); tap(b); return (q('#snack .sn-t').textContent === 'Meal 2 ticked' && r === 1) || r; });
  t('shell', 'toast still works', () => { U.toast('Hello'); return q('#snack .sn-t').textContent === 'Hello'; });
  t('shell', 'no Fira font', () => !/Fira/.test(document.documentElement.innerHTML.slice(0, 200000)) && !/Fira/.test(getComputedStyle(document.body).fontFamily));
  t('shell', 'primary is the action yellow', () => { setToday(30); const b = q('#main .btn.pri'); return getComputedStyle(b).backgroundColor === 'rgb(245, 197, 24)' || getComputedStyle(b).backgroundColor; });
  t('shell', 'details remember open', () => { q('#main').innerHTML = U.det('zz', 'Head', 'Body'); const d = q('details[data-k=zz]'); d.open = true; d.dispatchEvent(new Event('toggle')); return U.open.zz === true && U.det('zz', 'H', 'B').includes(' open'); });
  ```
- [ ] **Step 2:** Run `python3 tools/build.py && python3 tools/ui_check.py --only shell`. Expected: FAIL (five tabs, `#snack` missing, Fira present).
- [ ] **Step 3:** Swap the fonts:
  - `fonts/fonts.css` keeps only the Anton `@font-face`.
  - `git mv fonts/FiraSans-*.woff2 archive/fonts/`.
  - `tools/fonts.py` lists only Anton.
- [ ] **Step 4:** Rewrite `web/app.css` with the Global Constraints tokens and the classes listed above.
  - `--fb` is the system stack.
  - The nav is a 4-column grid; the active icon sits on a 56 × 32 `--s3` pill.
  - The snackbar is above the nav and the live bar, with a yellow action button.
- [ ] **Step 5:** Make the `ui-core.js`, shell and `ui-views.js` changes from the Interfaces block. In `test/stress.js`, use the tab list `['plan', 'train', 'food', 'progress']`, rename the fuel sub-tabs loop to `food`, and drop `me`.
- [ ] **Step 6:** Run `python3 tools/build.py && python3 tools/ui_check.py`. Expected: all sections pass. Check that the build line reports about 110 KB less than 508 KB.
- [ ] **Step 7:** Run `python3 tools/ui_shots.py today train food progress` and look at the four PNGs: dark surfaces, system font, yellow primary button.
- [ ] **Step 8:** Run `tools/check.sh` and expect `check passed`. Commit: `git add -A web fonts archive/fonts tools/fonts.py test && git commit -m "New clean dark style system, four tabs and a snackbar"`.

### Task 3: Today and the plan view

**Files:**
- Create: `web/ui-today.js`
- Modify:
  - `web/ui-views.js`: remove `U.V.today`, `U.V.plan`, `dayView`, `banners`, `sessionCard`, `timeline`, `prestart`, `finished`, `weekKV`, `U.SH.week`, `U.SH.day`, the today actions and `U.A.openDay`.
  - `tools/build.py`: add `ui-today.js` after `ui-views.js`.
  - `web/ui-core.js`: swipe-to-tick.
  - `web/app.css`, `test/ui.check.js`.

**Interfaces:**
- Consumes: `U.snack`, `U.accStyle`, `U.rig`, and the CSS utilities from Task 2.
- Produces:
  - `U.dayRows(n) -> Row[]`, one source of truth for the checklist and Up next. A Row is:
    ```
    { key, time: 'HH:MM' | 'Any' | '', at: minutes | null, title, sub (one line), info (full text),
      kind: 'tick' | 'input' | 'chips' | 'session' | 'info', done: boolean | null, open: attribute string | null }
    ```
    Key reference:

    | key | when | kind | opens |
    |---|---|---|---|
    | `weigh` | 04:00 | input | — |
    | `ankleAM` | — | chips | — |
    | `m1`–`m4` | 07:15, 13:00, 15:45, 17:45 | tick | meal sheet |
    | `waist` | 08:00, waist days | input | — |
    | `session` | leave time, or 11:00 on a cook day | session | `data-a="startSession"` |
    | `shop` | 12:45, `SH` days | info | button to Food → Shop |
    | `steps` | 14:00 on `R` days, else Any | tick | — |
    | `supp` | Any | tick | supplements sheet |
    | `mob` | Any | tick | mobility overlay |
    | `photo` | Any | tick | — |
    | `ankletest` | Any | info | ankle sheet; done = test saved |
    | `check` | Any | info | check-in sheet; done = saved |
    | `setup` | 18:30 | info | — (`done` is `null`) |
    | `bed` | 19:30 | tick | — |

    Every row with nothing of its own to open gets `open = 'data-a="sheet" data-v="row" data-arg="<key>|<n>"'`.
  - `U.upNext(n, nowMin) -> {row, when} | {all: true}`. It considers only rows that can be done (`done !== null` and kind ≠ `chips`).
    ```
    timed = doable rows with at !== null, sorted by at
    cur   = last index with timed[i].at <= nowMin, or -1
    if cur >= 0 and !timed[cur].done      -> {row: timed[cur], when: 'Now'}
    first undone timed row after cur      -> {row, when: row.time}
    first undone 'Any' row                -> {row, when: 'Any time'}
    first undone timed row before cur     -> {row, when: row.time}
    otherwise                             -> {all: true}
    ```
  - DOM contract:
    - Header `.dayhead` with prev and next `[data-a="dayGo"]` buttons whose `data-v` is always `n - 1` / `n + 1` (disabled on Day 1 and Day 84), a `Today` chip when viewing another day, and `[data-a="openPlan"]`.
    - `.wstrip` with 7 buttons. Each has `.cp.<colour>` plus `.done` / `.sel` / `.today` as they apply.
    - `.hero` with `.hero-ring b` = `"done/total"`.
    - `#upnext` (only when n is today and Up next is not the session).
    - `.scard` (the session card). Its `.eyebrow` reads `Up next` when Up next is the session.
    - `.row[data-k][data-n]` rows. Rows of kind `tick` other than the session also get `data-swipe="1"`. The control is `.chk[data-a="chk"]`, `input[data-in]`, or `.chips`.
  - Sheets: `U.SH.row('key|n')` shows the time, title, `info` and the row's control. `U.SH.day(n)` and `U.SH.week(w)` move here unchanged.
  - Actions moved here unchanged: `dayGo`, `weigh`, `waist`, `base`, `ankleAM`, `jog`, `moveDay`, `swapDays`, `undoMove`, `flag`, `goFood`, `cookStarter`, `openDay`, `openPlan`.
  - `U.A.chk` keeps its session redirect. After a toggle it calls `U.snack('<item label> ticked' | '<item label> unticked', {action: 'Undo', run: () => { ENG.toggle(n, k, before); U.refresh(); }})`.
  - Swipe in `ui-core.js`:
    - It applies to touches that start on `#main .row[data-swipe]` and not inside `input`, `button` or `.chips`.
    - While dragging right, the row follows the finger up to 96 px, unless reduced motion is on.
    - On release, `dx >= 72 && |dy| <= |dx| / 2` calls `U.A.chk({dataset: {n, k}})`. Anything else snaps back.
    - Rows need `touch-action: pan-y`.
  - Plan view `U.V.plan()`:
    - A back `.ib` (calls `G.appBack`) and the title `84 days`.
    - The legend, the calendar, and the selected week's `weekKV`.
    - "How it gets harder", "Every day", "Rest days" and the batches text leave this screen; they go to Train guides in Task 5.
  - Prestart and finished views are restyled with the same content.

- [ ] **Step 1:** Add section `today` to `test/ui.check.js`. `n` is today's day number in each check.
  ```js
  t('today', 'rows in time order', () => { setToday(30); const a = U.dayRows(30).filter(r => r.at !== null).map(r => r.at); return a.every((x, i) => !i || x >= a[i - 1]) || a.join(); });
  t('today', 'up next before 04:00 is the weigh-in', () => { setToday(30); const u = U.upNext(30, 200); return (u.row.key === 'weigh' && u.when === '04:00') || JSON.stringify(u); });
  t('today', 'up next at 13:00 is Meal 2 now', () => { setToday(30); const u = U.upNext(30, 780); return (u.row.key === 'm2' && u.when === 'Now') || u.row.key + u.when; });
  t('today', 'up next skips done', () => { setToday(30, { m2: 1 }); const u = U.upNext(30, 780); return (u.row.key === 'm3' && u.when === '15:45') || u.row.key; });
  t('today', 'never set up tomorrow', () => { setToday(30, { m4: 1 }); const u = U.upNext(30, 18 * 60 + 40); return u.row.key === 'bed' || u.row.key; });
  t('today', 'all done', () => { setToday(30); ENG.items(30).forEach(i => ENG.toggle(30, i.key, true)); const L = ENG.day(30); L.w = 90; L.swim = { done: true }; return U.upNext(30, 1200).all === true || JSON.stringify(U.upNext(30, 1200)); });
  t('today', 'session as up next labels the card', () => { const g = gymDay(); setToday(g, { m1: 1 }); ENG.day(g).w = 90; const u = U.upNext(g, 600); U.render(); return (u.row.key === 'session' && !q('#upnext') && q('.scard .eyebrow').textContent === 'Up next') || u.row.key; });
  t('today', 'week strip', () => { setToday(30); return qa('.wstrip button').length === 7 && q('.wstrip .sel').textContent.includes('30'); });
  t('today', 'one-line rows', () => { setToday(30); const s = getComputedStyle(q('.row .row-sub')); return (s.whiteSpace === 'nowrap' && s.textOverflow === 'ellipsis') || s.whiteSpace; });
  t('today', 'tick then undo', () => { setToday(30); tap(q('.row[data-k=m1] .chk')); const on = ENG.done(30, 'm1'); tap(q('#snack .sn-a')); return (on && !ENG.done(30, 'm1')) || on; });
  t('today', 'swipe right ticks', () => { setToday(30); swipe(q('.row[data-k=bed]'), 90, 4); return ENG.done(30, 'bed'); });
  t('today', 'diagonal drag never ticks', () => { setToday(30); swipe(q('.row[data-k=bed]'), 80, 60); return !ENG.done(30, 'bed'); });
  t('today', 'input rows do not swipe', () => { setToday(30); return !q('.row[data-k=weigh]').hasAttribute('data-swipe'); });
  t('today', 'ticker keeps focus', () => { setToday(30); const i = q('.row[data-k=weigh] input'); i.focus(); U.tick(true); U.syncTicker(); return document.activeElement === i; });
  t('today', 'before Day 1', () => { setToday(-2); return (q('#main').textContent.includes('Day 1 in 3 days') && !q('[data-swipe]')) || q('#main').textContent.slice(0, 80); });
  t('today', 'after Day 84', () => { setToday(90); return q('#main').textContent.includes('84 days, done'); });
  t('today', 'edge days', () => { setToday(30); U.dayN = 1; U.render(); const a = q('.dayhead [data-v="0"]'); U.dayN = 84; U.render(); const b = q('.dayhead [data-v="85"]'); return (a.disabled && b.disabled) || 'not disabled'; });
  t('today', 'plan view and back', () => { setToday(30); tap(q('[data-a=openPlan]')); const ok = U.tab === 'plan' && qa('#main .cal .cp').length === 84 && !q('#main').textContent.includes('How it gets harder'); G.appBack(); return (ok && U.tab === 'today') || U.tab; });
  ```
- [ ] **Step 2:** Run `python3 tools/build.py && python3 tools/ui_check.py --only today`. Expected: FAIL (`U.dayRows` not defined).
- [ ] **Step 3:** Write `web/ui-today.js` with the Interfaces above. Move the reused code out of `web/ui-views.js` instead of copying it. Add `ui-today.js` to `tools/build.py`.
- [ ] **Step 4:** Add the swipe handler to `web/ui-core.js` and the Today and plan styles to `web/app.css`.
- [ ] **Step 5:** Run `python3 tools/build.py && python3 tools/ui_check.py`. Expected: every section passes.
- [ ] **Step 6:** Add shots `today` (day 30 at the real time), `today-gym` (a gym day), `today-holiday` (Day 22 with its holiday move alert), `prestart` and `plan`. Run `python3 tools/ui_shots.py today today-gym today-holiday prestart plan` and look at them. The Up next card, the session card and the first checklist rows should show without scrolling.
- [ ] **Step 7:** Run `tools/check.sh`. Commit: `git commit -am "Rebuild Today: week strip, Up next, one-line checklist with swipe and undo"` (add `web/ui-today.js` first).

### Task 4: The workout on one scrolling screen

**Files:**
- Modify:
  - `web/ui-flows.js`: rewrite the `U.OV.gym` render.
  - Remove `steps`, `warmPage`/`powerPage`/`exPage`/`jogPage`/`donePage` as pages, `setCard`, and `U.A.gStep`, `gGo`, `dAdj`, `dW`, `dSet`, `dUnit`, `undoSet`, `cancelEdit`, `delSet`, plus `st.edit`.
  - `web/ui-core.js`: remove the gym swipe handlers.
  - `web/app.css`, `test/stress.js` (gym loop: open, `U.renderOv(true)`, close), `test/ui.check.js`.

**Interfaces:**
- Consumes: `U.rig(..., still)`, `U.OV[name].after`, `U.snack`.
- Produces:
  - Body: a sticky `.jbar` with one `button.jb[data-a="gJump"][data-to="<card id>"]` per card. A chip gets `.done` when its part is complete. The cards follow in order:
    - `#gc-w`: warm-up checklist, ramp line, Day 1 ankle check. It collapses to one line once every item is ticked; tapping expands it.
    - `#gc-p`: power block, when `wo.power.length` is not 0.
    - `#gc-x<i>`: one per `wo.items[i]`. A pair shows both exercises in one card, with the alternating note.
    - `#gc-j`: easy jog, when `wo.jog`.
  - Exercise card, top to bottom:
    1. A still figure thumb. Only the first exercise with sets left animates.
    2. Name, and the target line `sets × reps · RIR in the tank · rest`.
    3. Today's weight, with its reason and last time.
    4. Hold and skip notes, the pinned note, and the set table (unchanged).
    5. The plate line.
    6. Effort chips (RIR and ankle), shown only while the exercise has sets left.
    7. Links: Steps (inline toggle), Guide (sheet) and Note.
  - Header: `U.ovHead('<name> · Day n', elapsed or "Not started", '<button class="btn pri sm" data-a="gFinish" data-n=n>Finish</button>')`. When the session is done, the button reads `Summary` and is a secondary button.
  - `U.A.gJump(el)` scrolls `.ov-body` so the card's top sits under the jump bar.
  - `U.A.gFinish(el)` → `U.openSheet('gymSum', n)`. `U.SH.gymSum(n)` shows minutes, sets/planned, volume, the volume change, PRs, muscles and unlogged sets. Its buttons are `[data-a="gymFinish"]` ("Save and finish", or "Close" when done) and `[data-a="closeSheet"]` ("Back to workout").
  - `U.A.gymFinish` keeps its meaning and also closes the sheet.
  - `o.st.scrollTo`:
    - On first render it is set to the first card with work left: the warm-up when nothing is logged, else the first exercise with sets left.
    - After `logSet` completes an exercise (and is not an edit), it is set to the next card.
    - `U.OV.gym.after(o)` scrolls to it once, then clears it.
  - `U.OV.gym.back(o)`: an active rest timer is cleared first; an open note editor is closed next; otherwise it returns `false`, so the overlay closes.

- [ ] **Step 1:** Add section `workout` to `test/ui.check.js`. In it, `g = gymDay()`, `wo = ENG.workout(g)` and `open = () => { setToday(g); U.openOv('gym', {n: g}); }`.
  ```js
  t('workout', 'one card per part', () => { open(); const want = 1 + (wo.power.length ? 1 : 0) + wo.items.length + (wo.jog ? 1 : 0); return qa('#overlay-root .gcard').length === want || qa('.gcard').length; });
  t('workout', 'jump bar matches cards', () => { open(); return qa('.jb').length === qa('.gcard').length; });
  t('workout', 'no pages left', () => { open(); return !q('.pdots') && !U.A.gStep && !q('.ov-foot .btn'); });
  t('workout', 'tick any order', () => { open(); const last = wo.items[wo.items.length - 1].exs.find(e => e.mode === 'lift'); tap(q(`#gc-x${wo.items.length - 1} .st-ck[data-id=${last.id}][data-i="0"]`)); const h = (ENG.S().hist[last.id] || []).find(x => x.d === g); return (h && h.sets.length === 1 && !(ENG.S().hist[wo.items[0].exs[0].id] || []).some(x => x.d === g)) || 'not logged'; });
  t('workout', 'rest shows as a bar', () => !!ENG.getRestTimer() && !!q('.rest.in.mini'));
  t('workout', 'back clears rest first', () => { G.appBack(); return !ENG.getRestTimer() && U.ov && U.ov.name === 'gym'; });
  t('workout', 'finish opens summary', () => { tap(q('[data-a=gFinish]')); return U.sheets.length === 1 && U.sheets[0].name === 'gymSum' && !!q('.sheet [data-a=gymFinish]'); });
  t('workout', 'back closes summary, not workout', () => { G.appBack(); return U.sheets.length === 0 && U.ov && U.ov.name === 'gym'; });
  t('workout', 'resume scrolls to first open exercise', () => { open(); const it = wo.items[0]; it.exs.filter(e => e.mode === 'lift').forEach(e => { for (let i = 0; i < e.sets; i++) tap(q(`.st-ck[data-id=${e.id}][data-i="${i}"]`)); }); U.closeOv(); U.openOv('gym', { n: g }); return U.ov.st.scrolledTo === 'gc-x1' || U.ov.st.scrolledTo; });
  t('workout', 'one figure animates', () => qa('#overlay-root .gcard[id^=gc-x] [data-rig]:not([data-still])').length === 1);
  t('workout', 'ticker keeps focus in a set', () => { const i = q('#overlay-root .st-in'); i.focus(); U.tick(true); return document.activeElement === i; });
  t('workout', 'save and finish', () => { tap(q('[data-a=gFinish]')); tap(q('.sheet [data-a=gymFinish]')); return ENG.done(g, 'gym') && !U.ov; });
  ```
  `U.OV.gym.after` records the card it scrolled to in `o.st.scrolledTo`, for this check.
- [ ] **Step 2:** Run `python3 tools/ui_check.py --only workout`. Expected: FAIL.
- [ ] **Step 3:** Rewrite the gym overlay in `web/ui-flows.js` to the Interfaces above. Keep these unchanged: `draft`, `order`, `nextSet`, `setTable` and its actions, warm-up, power, hold, notes, `logSet`'s PR and ankle rules, and `restHTML`, which starts in mini mode. Add the `U.SH.gymSum` sheet. Remove the gym swipe handlers from `web/ui-core.js`.
- [ ] **Step 4:** Add the workout styles to `web/app.css`. Update the gym loop in `test/stress.js`.
- [ ] **Step 5:** Run `python3 tools/build.py && python3 tools/ui_check.py`. Expected: all sections pass.
- [ ] **Step 6:** Add shots `workout` (a gym day with two sets logged and rest running) and `workout-sum`. Look at both.
- [ ] **Step 7:** Run `tools/check.sh`. Commit: `git commit -am "Workout on one scrolling screen with a jump bar and finish summary"`.

### Task 5: Train

**Files:**
- Create: `web/ui-train.js`
- Modify:
  - `web/ui-views.js`: remove the train views, `U.SH.ex`, `move`, `plates`, `workouts` and `workout`, `U.musclesHTML`, `U.stepsHTML`, `U.workoutRow`, `U.plateSVG`, `BARS`, `pcOut`, and the `pc*`, `ex*` and `rigToggle` actions.
  - `web/ui-core.js`: receives `U.lineChart` unchanged.
  - `tools/build.py`, `web/app.css`, `test/stress.js` (render the train tab once with every guide open), `test/ui.check.js`.

**Interfaces:**
- Consumes: `U.det`, `U.rig(..., still)`.
- Produces:
  - `U.V.train()`:
    - A `.top` header.
    - Workout cards `.wcard[data-k="A"|"B"|"pool"|"power"]`:
      - A and B: next day, date, exercise short names, then `Start` (`data-a="startSession"`) when that day is today, else `Open Day N` (`data-a="openDay"`).
      - Pool: test pace in Anton 40, easy pace, the next hard and easy swim, and `Swim test`.
      - Power: the next power day, jumps and sprints status, and the move names.
    - Tools rows: `[data-a="sheet"][data-v="plates"|"swimtest"|"ankle"]`.
    - Exercises: `input#exq[data-live="exSearch"]` plus one `.exr[data-q="<lowercase name + muscles>"][data-a="sheet"][data-v="ex"]` per `PLAN.EX` id, with a still figure, the name, muscles and the last top set. `#exnone` shows when nothing matches.
    - Guides, via `U.det`, keyed:

      | key | contents |
      |---|---|
      | `warm` | warm-up list, still figures |
      | `power` | text and every move |
      | `rules` | start table, adding weight, rest table, sideways notes with the busy-week toggle |
      | `rir` | reps-left table |
      | `tests` | ankle test, Day 83 test, stop rules, the three hold switches |
      | `weeks` | how it gets harder, plus the 12 week rows |
      | `daily` | every day and rest days |
      | `pool` | swim plans, the swim test, pool rules |
      | `day1` | Day 1 step by step |
  - `U.L.exSearch(el)` toggles `hidden` on `.exr` rows. It never re-renders, so the keyboard stays open.
  - Sheets and helpers move unchanged from `ui-views.js`: `U.SH.ex`, `U.SH.move`, `U.SH.plates`, `U.SH.workouts`, `U.SH.workout`, `U.musclesHTML`, `U.stepsHTML`, `U.workoutRow`, `U.plateSVG`.

- [ ] **Step 1:** Add section `train`:
  ```js
  t('train', 'workout cards', () => { setToday(30); U.tab = 'train'; U.render(); return qa('.wcard').map(c => c.dataset.k).join() === 'A,B,pool,power' || qa('.wcard').map(c => c.dataset.k).join(); });
  t('train', 'start only on the day', () => { const g = gymDay(); setToday(g); U.tab = 'train'; U.render(); return q(`.wcard[data-k=${ENG.kind(g)}] [data-a=startSession]`) !== null; });
  t('train', 'every exercise listed', () => qa('.exr').length === Object.keys(PLAN.EX).length);
  t('train', 'search filters without re-render', () => { const i = q('#exq'); i.focus(); i.value = 'curl'; U.L.exSearch(i); const vis = qa('.exr').filter(r => !r.hidden); const ok = vis.length > 0 && vis.every(r => r.dataset.q.includes('curl')) && document.activeElement === i; i.value = 'zzz'; U.L.exSearch(i); return (ok && !q('#exnone').hidden) || 'search'; });
  t('train', 'reference text kept', () => ['Day 1 starting weights', 'Stop rules', 'How it gets harder', 'Every day', 'Reps left in the tank'].every(s => q('#main').textContent.includes(s)));
  t('train', 'hold switch keeps guide open', () => { U.open.tests = true; U.render(); const b = ENG.S().ankle.holdFrom; tap(q('.dt[data-k=tests] .toggle[data-f=ankle]')); return (ENG.S().ankle.holdFrom !== b && q('.dt[data-k=tests]').open) || 'closed'; });
  t('train', 'exercise sheet', () => { tap(q('.exr')); const ok = U.sheets[0] && U.sheets[0].name === 'ex'; U.closeSheet(); return ok; });
  ```
- [ ] **Step 2:** Run `python3 tools/ui_check.py --only train`. Expected: FAIL.
- [ ] **Step 3:** Write `web/ui-train.js`. Move the sheets and helpers. Move `U.lineChart` to `web/ui-core.js`. Add the file to the build. Add the styles.
- [ ] **Step 4:** Run `python3 tools/build.py && python3 tools/ui_check.py`. Expected: all pass.
- [ ] **Step 5:** Add shots `train` and `train-guides` (every `U.open` key true). Look at them.
- [ ] **Step 6:** Run `tools/check.sh`. Commit: `git add web/ui-train.js && git commit -am "Rebuild Train: workout cards, exercise search, tools and guides"`.

### Task 6: Food

**Files:**
- Create: `web/ui-food.js`
- Modify: `web/ui-views.js` (remove the food code), `tools/build.py`, `web/app.css`, `test/stress.js` (food subs `today, cook, shop, kitchen`), `test/ui.check.js`

**Interfaces:**
- Produces:
  - `U.V.food()`:
    - A `.top` header `Food` with `.ib[data-a="sheet"][data-v="why"]`.
    - A `.seg` of `today, cook, shop, kitchen`, bound to `U.sub.food`.
  - Food → Today:
    - Calories in Anton 40, then protein, carbs and fat on one line, then the meal bar.
    - `.mrow[data-a="sheet"][data-v="meal"][data-arg="i|t"]` rows show time, name, kcal and protein. They carry `.chk[data-a="chk"][data-k="m<i>"][data-n=t]` only when `1 <= t <= 84`, where `t` is `ENG.todayN()`.
    - Then rows for rice level (rice sheet), supplements (supp sheet), Rice and dal in the Ninja, Batch amounts and Your week.
  - Food → Cook: the starter-batch card (before Day 1), the next cook day card, the gantt and the containers.
  - Food → Shop: the existing shop list, restyled. The "Already bought for Rotation B?" notes go under a `U.det('rotb', …)`.
  - Food → Kitchen: `U.det` sections for kit, Ninja notes, containers, storage, reheat, freezer and fixes. Fixes covers when something goes wrong, changing calories, bored after Day 28, and the bigger swap.
  - `U.SH.why()`: one menu (`WHY_ONE`), why 2,600 (`WHY_2600`), why Rotation A (`WHY_A`), and the `LOCKIN` line.
  - Sheets and helpers move unchanged: `meal`, `supp`, `rice`, `ninja`, `batch`, `rhythm`, `U.gantt`, `U.boxMap`, `U.partsCalc`, `U.batchTable`. The rhythm sheet's time rows switch from the removed `tlRow` to `.row` markup.

- [ ] **Step 1:** Add section `food`:
  ```js
  t('food', 'four tabs', () => { setToday(30); U.tab = 'food'; U.sub.food = 'today'; U.render(); return qa('#main .seg button').map(b => b.dataset.v).join() === 'today,cook,shop,kitchen'; });
  t('food', 'meal tick shared with Today', () => { tap(q('.mrow[data-arg^="2|"] .chk')); U.tab = 'today'; U.render(); return ENG.done(30, 'm2') && !!q('.row[data-k=m2] .chk.on'); });
  t('food', 'no ticks before Day 1', () => { setToday(-2); U.tab = 'food'; U.render(); return qa('#main .chk').length === 0; });
  t('food', 'short root', () => { setToday(30); U.tab = 'food'; U.sub.food = 'today'; U.render(); return q('#main').textContent.length < 1200 || q('#main').textContent.length; });
  t('food', 'why sheet keeps the reasons', () => U.SH.why().body.includes('2,600'));
  t('food', 'kitchen keeps fixes', () => { U.sub.food = 'kitchen'; U.render(); return q('#main').textContent.includes('When something goes wrong'); });
  t('food', 'every sub renders', () => ['today', 'cook', 'shop', 'kitchen'].every(s => { U.sub.food = s; U.render(); return q('#main').textContent.length > 100; }));
  ```
- [ ] **Step 2:** Run `python3 tools/ui_check.py --only food`. Expected: FAIL.
- [ ] **Step 3:** Write `web/ui-food.js`, move the code, add the file to the build, add the styles.
- [ ] **Step 4:** Run `python3 tools/build.py && python3 tools/ui_check.py`. Expected: all pass.
- [ ] **Step 5:** Add shots `food`, `food-cook`, `food-shop` and `food-kitchen`. Look at them.
- [ ] **Step 6:** Run `tools/check.sh`. Commit: `git add web/ui-food.js && git commit -am "Rebuild Food: today's meals with ticks, cook, shop and kitchen"`.

### Task 7: Progress and settings, then archive ui-views.js

**Files:**
- Create: `web/ui-progress.js`
- Move: `web/ui-views.js` → `archive/ui-v1.5/ui-views.js`. Use `git mv`, then write the v1.5 content into it with `git show d473c0f:web/ui-views.js`, so the archive holds the real old file.
- Modify: `tools/build.py` (drop `ui-views.js`), `web/app.css`, `test/stress.js` (progress subs), `test/ui.check.js`

**Interfaces:**
- Produces:
  - `U.V.progress()`:
    - A `.top` header `Progress` with `.ib[data-a="sheet"][data-v="settings"]`.
    - The level card (bar weight, level, `U.barbell`, XP bar, how much to the next level).
    - Six `.stat` tiles: day streak, best streak, locked-in days, gym sessions out of 36, swims out of 24, PRs.
    - One line: `N cook days · M meals logged · B/total badges`.
    - A `.seg` of `workouts, body, badges`, bound to `U.sub.progress`:
      - Workouts: the 4 most recent workouts, See all, and the big lifts list.
      - Body: weight chart, waist chart, check-in rows and the swim test pace table.
      - Badges: the badge grid.
  - `U.SH.settings()`: Day 1 date, units, sounds, vibration, keep the screen on, back up, restore, reset, what changed from the Gemini plan, and the version line. Every control keeps its v1.5 action names: `setStart`, `setUnit`, `setFlag`, `export`, `import`, `resetAll`.
  - These move unchanged: `badge`, `checkin`, `ankle`, `swimtest`, `timers` and `day1` sheets; `U.barbell`; the `ciSave`, `ank*`, `sw*`, `sheetSwap` and `stopTimer` actions; `G.onImport` and `G.onExported`.

- [ ] **Step 1:** Add section `progress`:
  ```js
  t('progress', 'six stats and three tabs', () => { setToday(30); U.tab = 'progress'; U.sub.progress = 'workouts'; U.render(); return qa('#main .stat').length === 6 && qa('#main .seg button').map(b => b.dataset.v).join() === 'workouts,body,badges'; });
  t('progress', 'settings behind the gear', () => { const root = q('#main').textContent; tap(q('[data-v=settings]')); const sh = q('.sheet').textContent; U.closeSheet(); return (!root.includes('Reset all data') && ['Reset all data', 'Back up your data', 'What changed from the Gemini plan', 'Day 1'].every(s => sh.includes(s))) || 'settings'; });
  t('progress', 'body charts', () => { U.sub.progress = 'body'; U.render(); return !!q('#main .chart svg') && qa('#main .ci-row').length === PLAN.CHECKINS.length; });
  t('progress', 'badges', () => { U.sub.progress = 'badges'; U.render(); return qa('#main .bdg').length === PLAN.BADGES.length; });
  t('progress', 'unit switch still works', () => { U.openSheet('settings'); tap(q('.sheet [data-a=setUnit][data-v=lb]')); const ok = ENG.S().unit === 'lb'; U.closeSheet(); return ok; });
  ```
- [ ] **Step 2:** Run `python3 tools/ui_check.py --only progress`. Expected: FAIL.
- [ ] **Step 3:** Write `web/ui-progress.js` and move the code. By now `web/ui-views.js` holds no code that is still used. Archive it as described, drop it from `tools/build.py`, and add the styles.
- [ ] **Step 4:** Run `python3 tools/build.py && python3 tools/ui_check.py`. Expected: all pass. Also run `grep -c "" web/ui-views.js`; expected: no such file.
- [ ] **Step 5:** Add shots `progress`, `progress-body`, `progress-badges` and `settings`. Look at them.
- [ ] **Step 6:** Run `tools/check.sh`. Commit: `git add -A web archive/ui-v1.5 tools/build.py test && git commit -m "Rebuild Progress with settings behind a gear; archive the v1.5 views file"`.

### Task 8: Overlays, sheets and the style audit

**Files:**
- Modify: `web/ui-flows.js` (onboarding, swim, cook, mobility and test-day templates), the sheet templates in `web/ui-today.js`, `ui-train.js`, `ui-food.js` and `ui-progress.js`, `web/ui-core.js` (picker and confirm), `web/app.css`, `test/ui.check.js`

**Interfaces:**
- Produces:
  - No inline `font-size`, `font`, `color` or `--acc` in templates; classes replace them. Allowed inline styles:
    - layout widths, flex shares and positions (gantt, charts);
    - the `--c` / `--sc` colour variables;
    - `--hl` for figures.
  - The mobility and rest countdowns use `.d64`, the only 64 px text.
  - Onboarding, swim, cook, mobility and test day keep their content and actions, on `.card` / `.row` / `.btn` markup.

- [ ] **Step 1:** Add section `style`. A helper `screens()` yields every screen in turn:
  - today, plan, train with all guides open;
  - food: today, cook, shop and kitchen;
  - progress: workouts, body and badges;
  - overlays: onboard, gym, swim (day 2 and day 30), cook, mob and test;
  - sheets: meal 2, ex legpress, checkin 28, ankle 28, swimtest 2, settings, gymSum.

  For each one, the checks collect the computed `font-size` of every element that has its own non-blank text:
  ```js
  t('style', 'type scale', () => { const bad = new Set(); screens(root => textEls(root).forEach(el => { const px = parseFloat(getComputedStyle(el).fontSize); if (![12, 14, 16, 20, 28, 40, 64].includes(px)) bad.add(px + ' ' + el.className); })); return bad.size === 0 || [...bad].slice(0, 8).join(' | '); });
  t('style', 'no inline type or colour', () => { const bad = []; screens(root => qa('[style]', root).forEach(el => { if (/font-size|(^|;)\s*font:|(^|;)\s*color:|--acc/.test(el.getAttribute('style'))) bad.push(el.className || el.tagName); })); return bad.length === 0 || bad.slice(0, 8).join(' | '); });
  t('style', 'one action colour', () => { const bad = []; screens(root => qa('.btn.pri', root).forEach(b => { if (getComputedStyle(b).backgroundColor !== 'rgb(245, 197, 24)') bad.push(b.textContent.trim()); })); return bad.length === 0 || bad.join(' | '); });
  t('style', 'radii', () => { const ok = [10, 14, 20, 24]; const bad = []; screens(root => qa('.btn,.card,.inp,.chipb,.seg', root).forEach(el => { const r = parseFloat(getComputedStyle(el).borderTopLeftRadius); if (!ok.includes(r) && r < 99) bad.push(el.className + ' ' + r); })); return bad.length === 0 || bad.slice(0, 8).join(' | '); });
  ```
  `textEls(root)` returns every element under `root` that is not an SVG element and has a direct child text node with non-space text.
- [ ] **Step 2:** Run `python3 tools/ui_check.py --only style`. Expected: FAIL, with a list of offenders.
- [ ] **Step 3:** Fix the offenders in the templates and the CSS until the section passes. Do not change content or actions.
- [ ] **Step 4:** Run `python3 tools/build.py && python3 tools/ui_check.py`. Expected: all sections pass.
- [ ] **Step 5:** Add shots `onboard`, `swim`, `swimtest`, `cook`, `mob`, `testday`, `meal`, `exsheet` and `checkin`. Look at every one.
- [ ] **Step 6:** Run `tools/check.sh`. Commit: `git commit -am "Bring every overlay and sheet onto the new type scale and colours"`.

### Task 9: Narrow screens, full verification, docs and bundled copies

**Files:**
- Modify: `test/ui.check.js` (section `narrow`), `AGENTS.md`, `README.md` (tab names in the text only; screenshots are a follow-up), `docs/app/index.html`, `android/app/src/main/assets/index.html`
- Move: `tools/ui_test.py` and `test/s1.json`–`test/s8.json` → `archive/ui-v1.5-tests/`. These are Playwright scenarios written for the v1.5 screens.

- [ ] **Step 1:** Add section `narrow`. It runs only when `innerWidth <= 360`:
  ```js
  t('narrow', 'no sideways scroll', () => { const bad = []; [['today'], ['plan'], ['train'], ['food', 'today'], ['food', 'cook'], ['food', 'shop'], ['food', 'kitchen'], ['progress', 'workouts'], ['progress', 'body'], ['progress', 'badges']].forEach(([tab, sub]) => { setToday(30); U.tab = tab; if (sub) U.sub[tab] = sub; U.render(); const m = q('#main'); if (m.scrollWidth > m.clientWidth + 1) bad.push(tab + (sub ? '/' + sub : '') + ' ' + m.scrollWidth); }); return bad.length === 0 || bad.join(' | '); });
  ```
- [ ] **Step 2:** Run `python3 tools/ui_check.py --width 320 --height 640`. Expected: all pass. Fix any overflow; truncation is allowed, sideways scroll is not.
- [ ] **Step 3:** Run `python3 tools/ui_shots.py` (every shot) and look at each PNG at 393 × 817. Note anything that misreads and fix it.
  Then, in the browser pane at 393 × 817, run these flows by hand:
  - onboarding on a fresh install;
  - tick and undo, and swipe a row;
  - start a workout and log sets with Enter;
  - leave the workout, resume it from the live bar, and finish it;
  - a swim, cook mode with a timer, and mobility;
  - a check-in apply;
  - a backup, then a restore of that file.
- [ ] **Step 4:** Archive the v1.5 Playwright scenario tests. Update `AGENTS.md`:
  - the layout line names `ui-today.js`, `ui-train.js`, `ui-food.js`, `ui-progress.js` and `ui-flows.js`;
  - "Check your work" says `tools/check.sh` also runs `tools/ui_check.py` (headless Chrome, skipped when none is found);
  - `tools/ui_shots.py` writes screenshots.

  In `README.md`, update any text that names the old five tabs.
- [ ] **Step 5:** Run `tools/check.sh`. Expected:
  - The output ends with `UI checks: <n> passed, 0 failed` and `check passed`.
  - The build is about 400 KB.
  - `git diff --stat d473c0f -- web/engine.js web/data.js` shows nothing.
- [ ] **Step 6:** Copy the build to both bundled locations:
  ```bash
  cp dist/index.html docs/app/index.html && cp dist/index.html android/app/src/main/assets/index.html
  ```
- [ ] **Step 7:** Commit: `git add -A && git commit -m "Narrow-screen check, docs, archived v1.5 UI tests, synced bundled app"`. Before committing, `git status` must show only this branch's files.
