# Plates 84: notes for AI coding agents

Shared context for Claude Code, Antigravity and any other agent working in this folder.
Keep it short and keep it true. Update it when the build or layout changes.

## What this is

An offline Android app (package `com.pallav.plates`): an 84-day lifting, swimming and meal-prep plan.
The app is a single-file web app (HTML, CSS, JS, fonts embedded) inside a small native WebView shell.
GitHub: https://github.com/Pallavlohan/plates-84

## Hard rules

- **Offline only.** No internet permission, no network calls, no analytics, no CDN links, no cloud APIs.
  The only manifest permission is vibration. Do not add more.
- **No new dependencies** in the web app. Plain HTML, CSS and JavaScript.
- **Never commit** `*.jks`, `*.keystore`, `keystore.properties`, `local.properties` or any secret.
- Do not delete files; move unused ones to an `archive/` folder.
- Not medical advice: keep the safety gates (ankle test, jog gate, holds) intact.

## Layout

```
web/       app source. data.js = the plan, engine.js = rules, rig.js = SVG figures, ui-*.js = screens
android/   WebView shell, Gradle project
tools/     build.py (builds dist/index.html), ui_test.py, shot.py, check.sh
test/      engine.test.js (node), stress.js (runs in a browser page, not node)
docs/      GitHub Pages site plus a copy of the web app and the APK
```

## Check your work

```bash
tools/check.sh          # builds dist/index.html and runs the engine tests; must end with ALL OK
```

UI tests (`tools/ui_test.py`) and screenshots (`tools/shot.py`) need Playwright and a Chrome.
Set `CHROME_PATH` to a Chrome binary, or let Playwright use its own Chromium.

After a web change, keep the bundled copies in step with the build:

```bash
cp dist/index.html docs/app/index.html && cp dist/index.html android/app/src/main/assets/index.html
```

## Build the APK

Needs JDK 17+ and the Android SDK (`platforms;android-35`, `build-tools;35.0.0`). See README.md.
Copy `dist/index.html` to `android/app/src/main/assets/index.html` before `./gradlew assembleRelease`.
Release signing needs `android/keystore.properties`, which is intentionally not in git.

## Conventions

- Work on a branch, not on `main`. Small commits with plain messages.
- The 84-day plan lives only in `web/data.js`; rules that act on it live in `web/engine.js`.
  Change engine rules and add a test in `test/engine.test.js` in the same commit.
