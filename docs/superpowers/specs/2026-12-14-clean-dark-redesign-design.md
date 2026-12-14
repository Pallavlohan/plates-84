# Plates 84: clean dark redesign

Date: 2026-12-14. Approved by the owner in chat ("Clean dark, go ahead").

## Intent

The owner wants every screen rebuilt: a new look, and the quickest possible way through the day and the
workouts, at least as good as Hevy (which they use alongside this app on a POCO F1). "Efficient" means less
scrolling, reading and tapping, not raw speed: every screen already renders in a few milliseconds.

The test of success: at 4 am or between sets, open the app, see the one thing to do next, do it in one tap,
and it looks as polished as the best fitness apps.

## What the audit found (v1.5 plus the live-bar work)

- Screens are long: Today is 2.3 phone screens, Plan 3.7, Train 3.1, Fuel 3.0, Me 4.8.
- Screens are wordy: Fuel and Plan read like documents; every checklist row has 2–3 lines of text.
- The style grew piece by piece: 27 font sizes, 49 colours, 17 corner radii, 423 inline `style=` attributes.
- Logging a set is already one tap (prefilled, Hevy-style). The friction is around it: paging through the
  workout with Next, and the 10-row checklist.

## Goals

1. Four tabs: **Today, Train, Food, Progress**. The 84-day plan opens from a week strip on Today.
2. **Today** answers "what now?": a week strip, a compact hero, an **Up next** card that follows the clock,
   the session card with one Start button, and the checklist as one-line rows. Tap a row for detail, swipe it
   to tick, undo any tick from a snackbar.
3. **Workout** is one scrolling screen (Hevy-style) instead of pages: warm-up, power block and every exercise
   are cards; tick any set in any order; a jump bar moves between exercises; Finish sits in the header.
4. **Train** shows the workouts as cards with Start, a searchable exercise list, tools (plate calculator,
   swim test, ankle test) and the rules as collapsible guides.
5. **Food** shows today's meals with calories, protein and a tick; Cook, Shop and Kitchen as tabs; long
   explanations behind an info button.
6. **Progress** shows the bar and level, key stats, then Workouts / Body / Badges tabs. Settings move to a
   gear icon.
7. One visual system (tokens below). Text in the phone's own font; Anton only for big numbers and titles.

## Non-goals

- No change to the plan (`web/data.js`), the rules (`web/engine.js`) or the saved-data format. Backups stay
  compatible both ways.
- No light theme in this work (it can follow later on the same tokens).
- No APK release, no version bump, no new permissions, no network, no new dependencies.

## Anti-goals (a failure even if it "works")

- Any feature or safety gate lost: ankle and shoulder holds, the jog gate, stop rules, check-ins, badges,
  backups, timers, cook mode, swim tests, test day, day swaps.
- Saved data that no longer loads.
- A slower app on the POCO F1 (for example many figures animating at once).
- Reference text that can no longer be found: everything that exists today stays reachable in two taps.

## Constraints

- Offline single-file web app in a WebView; plain HTML, CSS and JavaScript; built by `tools/build.py`.
- Hard rules in `AGENTS.md` stay: offline only, no new dependencies, keep the safety gates, archive instead
  of delete, work on a branch.
- Phone: about 393 × 817 CSS px, LCD, Android WebView. Touch targets at least 44 px. Respect font scale and
  reduced motion.

## Approaches considered

1. **Restyle only**: new CSS over today's markup. Fast and low risk, but the long screens and the paged
   workout stay, so it misses "most efficient".
2. **Rebuild the UI layer on a new style system, keep engine and data** (chosen). Rewrite the screen
   templates and the stylesheet; reuse the actions, sheets and engine calls.
3. **Rewrite with a UI framework** (Preact, Lit). Cleaner components, but it breaks the no-dependency rule
   and puts every screen at risk at once.

The owner approved approach 2 and the clean dark look over a light, Hevy-style look.

## Visual system

| Token | Value |
|---|---|
| Background, surfaces | `--bg #0B0E13`, `--s1 #13171E`, `--s2 #1B2029`, `--s3 #252B36` |
| Hairlines | `--line rgba(255,255,255,.07)`, `--line2 rgba(255,255,255,.12)` |
| Text | `--tx #F3F5F8`, `--tx2 #BAC2CE`, `--mu #8C96A6` (6.4:1 on bg, 5.5:1 on `--s2`) |
| Action colour | `--acc #F5C518` with dark text `#0B0E13`: every primary button |
| Plate colours (identity only) | red `#E0483A`, blue `#3A78E6`, yellow `#F5C518`, green `#1F9D58`, white `#ECEFF3` |
| Status | ok `#34C77B`, warn = action yellow, bad `#F0544A` |
| Type sizes (6) | 12, 14, 16, 20, 28, 40 px |
| Fonts | text: `system-ui, Roboto, "Segoe UI", sans-serif`; display: Anton (numbers, titles) |
| Radii | 10 (chips, small controls), 14 (inputs, buttons), 20 (cards), 24 (sheets), pill |
| Spacing | 4, 8, 12, 16, 24, 32 |

Session colours appear only as plate badges, dots and thin accents, never as big coloured areas. Meal
colours (m1–m4, rice, prep) stay for the cook-day chart and meal markers.

Components: top bar (large title + optional icon action), card, list row (one line + one-line subtitle),
primary / secondary / text buttons, chips, segmented tabs, toggle, number input, plate badge, stat tile,
bottom sheet, snackbar with action, bottom nav with a pill behind the active icon, live-session bar.

## Screens

### Shell
- Bottom nav: Today, Train, Food, Progress. Active tab: icon on a pill, white label.
- Live-session bar above the nav (kept from the previous change), restyled.
- Snackbar replaces the toast: same position above the nav; optional action button ("Undo").
- Timer pill (running kitchen timers) unchanged in function, restyled.

### Today
- Day row: previous / next day buttons, date and "Week 5 · Build"; a "Today" chip when viewing another day.
- Week strip: the 7 plates of the viewed day's week (session colour, tick when the session is logged,
  ring on the viewed day). Tap a plate to view that day. "84 days" link opens the plan view.
- Hero: plate badge with the day number, session name (Anton 28), one-line description, a ring showing
  checks done (`7/10`).
- Alerts (holidays, holds, check-ins, backups, jog question…): same rules as today, compact cards.
- **Up next** (today only): the first unticked timed row of the day, in time order. Shows the time
  ("13:00" or "Now"), the title, one line of detail and its action (tick, or Open for sessions and sheets).
  When the next thing is the session itself, the session card is labelled Up next instead.
- Session card: figure thumbnail, name, one meta line (exercises, minutes, leave time), compact exercise or
  swim list, one primary button (Start / Continue / Review).
- Checklist: one-line rows (time · title · one-line detail · control). Weigh-in and waist keep inline number
  inputs; the morning ankle row keeps its 0–3+ chips. Tap a row for its sheet (meal, supplements, mobility,
  check-in, ankle test, or a small detail sheet). Swipe right to tick; a snackbar offers Undo.

### Plan (opened from Today, back arrow returns)
- The 84-plate calendar and the selected week's details. Reference text from the old Plan tab ("How it gets
  harder", "Every day", "Rest days", batches) moves to Train → Guides.

### Workout (gym overlay)
- Header: close, "Gym B · Day 32", elapsed clock, Finish.
- Jump bar: W, P, 1…n chips; a chip fills when that part is done; tap scrolls to the card.
- Cards in order: warm-up (checklist, collapses when done), power block, each exercise or pair, easy jog.
- Exercise card: small figure (animated only for the current exercise), name, target line, today's weight
  and why, last time, pinned note, set table, effort chips. Steps and the full guide open from the card.
- After the last set of an exercise the next card scrolls into view. Rest timer stays as the mini bar.
- Finish opens the summary (time, sets, volume, PRs, muscles) with "Save and finish" and "Back to workout".
- Reopening a started workout scrolls to the first exercise with sets left. The swipe-between-pages gesture
  is removed (there are no pages).

### Train
- Workout cards: Gym A, Gym B (next day, exercise names, Start or Open Day N), Pool (test pace, next swims),
  Power block (next day, jumps / sprints status).
- Tools: plate calculator, swim test, ankle test.
- Exercises: search box and the full list with figures; tap for the guide sheet.
- Guides (collapsible): warm-up, rules (start weights, adding weight, rest, busy week), tests and stop rules
  (with the hold switches), the 12 weeks, every day and rest days, Day 1 step by step.

### Food
- Header with an info button ("Why this menu": one menu, 2,600 kcal, Rotation A).
- Tabs: **Today**, Cook, Shop, Kitchen.
- Today: calories (Anton 40), protein / carbs / fat, meal bar; the four meals as rows with time, kcal,
  protein and a tick (the same tick as on Today); rice level and supplements rows; guide rows (rice and dal
  in the Ninja, batch amounts, your week).
- Cook: next cook day, the minute-by-minute chart, containers. Shop: as now, restyled. Kitchen: kit, Ninja
  notes, storage, reheat, freezer and fixes as collapsible sections.

### Progress
- Header with a gear icon (settings sheet: Day 1, units, sounds, vibration, screen on, back up, restore,
  reset, about, what changed from the Gemini plan).
- Level card (bar, barbell, progress to the next level).
- Six stat tiles: day streak, best streak, locked-in days, gym sessions, swims, PRs; one line with cook days
  and meals logged.
- Tabs: **Workouts** (recent workouts, see all, big lifts), **Body** (weight with 7-day average, waist,
  check-ins, swim test pace), **Badges**.

### Other overlays and sheets
Onboarding, swim, cook mode, mobility, test day, check-in, ankle test, swim test, plate calculator, meal,
exercise, week, day, workout history and badge sheets keep their content and behaviour and take the new
style.

## Behaviour details

- Swipe to tick: horizontal drag on a checklist row over 72 px ticks or unticks it; only when horizontal
  movement clearly beats vertical; never on rows with inputs or chips; reduced motion skips the animation.
- Undo: ticking or unticking a checklist row or a meal shows "Meal 2 ticked · Undo" for 4 seconds; Undo
  restores the previous state.
- Back button order stays: picker → sheet over overlay → overlay → sheet → plan view → Today.
- Efficiency rules for every screen: one primary action visible without scrolling; subtitles one line;
  explanations in sheets or collapsible sections; no paragraph longer than three lines on a tab root.

## Builder's calls (made while writing; the owner can overrule)

- Internal tab keys become `today`, `train`, `food`, `progress`; `plan` is a view without a tab.
- Fira Sans is removed from the build (its font files move to `archive/`); Anton stays embedded.
- Figures in workout cards other than the current exercise show a still pose to save battery.
- Up next only considers rows that can be done (a tick, an input or the session); rows like "Set up
  tomorrow" never show. When every timed row is done it falls back to the first open "Any" row; when
  everything is done it shows a short "All done today" line.
- Swipe to tick is off for the session row (its tick opens the session, as today) and for rows with
  inputs or chips.
- Food → Today ticks belong to today's plan day; before Day 1 and after Day 84 the meal rows have no tick.
- Exact spacing, icon drawings and copy trims are left to the builder within the tokens above.

## Verification

- `tools/check.sh` ends with ALL OK (engine untouched).
- `test/stress.js` updated for the new tabs and the list workout; it runs every day, overlay and tab in a
  browser with no errors.
- Every screen checked in a 393 × 817 browser with sample data (day 30), a fresh install (onboarding,
  before Day 1), Day 1, a holiday swap, a check-in, and the finished state; no console errors.
- Flows checked by hand: onboarding, tick and undo, weigh-in, start a workout, log sets, rest timer, finish,
  resume from the live bar, swim, cook mode, mobility, check-in apply, backup.

## Follow-ups (not in this work)

- New README and website screenshots once the owner is happy with the look.
- A light theme on the same tokens, if wanted.
- A signed APK release.
