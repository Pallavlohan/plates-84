# Plates 84: notes for AI coding agents

Shared context for Claude Code, Antigravity and any other agent working in this folder.
Keep it short and keep it true. Update it when the build or layout changes.

## What this is

An offline Android app (package `com.pallav.plates`): an 84-day lifting, swimming and meal-prep plan.
The app is a single-file web app (HTML, CSS, JS, fonts embedded) inside a small native WebView shell.
GitHub: https://github.com/Pallavlohan/plates-84

## Hard rules

- **Offline only.** No internet permission, no network calls, no analytics, no CDN links, no cloud APIs.
  The only manifest permissions are `VIBRATE` and `POST_NOTIFICATIONS` (for background rest/cook timer alerts). Do not add more.
- **No new dependencies** in the web app. Plain HTML, CSS and JavaScript.
- **Never commit** `*.jks`, `*.keystore`, `keystore.properties`, `local.properties` or any secret.
- Do not delete files; move unused ones to an `archive/` folder.
- Not medical advice: keep the safety gates (ankle test, jog gate, holds) intact.

## Layout

```
web/       app source. data.js = the plan, engine.js = rules, rig.js = SVG figures, body.js = muscle map,
           ui-core.js = shell and shared helpers, ui-today.js, ui-train.js, ui-food.js, ui-progress.js = the four tabs,
           ui-flows.js = workout, swim, cook, mobility, test day and onboarding screens
android/   WebView shell, Gradle project
tools/     build.py (builds dist/index.html), check.sh, ui_check.py (UI checks), ui_shots.py (screenshots)
test/      engine.test.js (node), ui.check.js (UI checks and screenshot setups), stress.js (all 84 days), state30.json (sample data)
docs/      GitHub Pages site plus a copy of the web app and the APK
```

## Check your work

```bash
tools/check.sh          # builds dist/index.html and runs the engine tests; must end with ALL OK
```

`tools/check.sh` also runs `tools/ui_check.py`: the UI checks in `test/ui.check.js` and the stress test, in headless Chrome
(chrome-headless-shell). They are skipped when no Chrome is found. `python3 tools/ui_check.py --only food` runs one section;
`--width 320 --height 640` runs them on a narrow screen.

`python3 tools/ui_shots.py [names]` writes screenshots of the named `shot(...)` setups to `shots/v2/` (git-ignored).
The v1.5 Playwright scripts are in `archive/ui-v1.5-tests/`.

After a web change, keep the bundled copies in step with the build:

```bash
cp dist/index.html docs/app/index.html && cp dist/index.html android/app/src/main/assets/index.html
```

## Build the APK

Needs JDK 17+ and the Android SDK (`platforms;android-35`, `build-tools;35.0.0`). Verified on macOS with Homebrew:
`brew install openjdk@17` and the SDK at `~/Library/Android/sdk`.

```bash
python3 tools/build.py && cp dist/index.html android/app/src/main/assets/index.html
export JAVA_HOME=/opt/homebrew/opt/openjdk@17 ANDROID_HOME="$HOME/Library/Android/sdk"
cd android && ./gradlew assembleRelease     # writes app/build/outputs/apk/release/app-release.apk
"$ANDROID_HOME/build-tools/35.0.0/apksigner" verify --print-certs app/build/outputs/apk/release/app-release.apk
```

- Release signing uses a key config that lives outside this folder, found in this order: `$PLATES84_KEYSTORE_PROPERTIES`,
  then `~/.android/plates84-release/keystore.properties` (its `storeFile` may be relative to that file), then a git-ignored
  `android/keystore.properties`. With none of them Gradle builds an unsigned APK. Do not open, print, copy or move these files.
  Always sign with the same key as v1.0, or Android refuses to install the update over the old app and the user's data is lost.
  Compare the `apksigner` certificate SHA-256 with the previous APK before handing one over.
- Raise `versionCode` in `android/app/build.gradle` on every release, or Android treats it as a downgrade.
- Do not publish an APK to the project site (`docs/download/`) without the owner asking.

## Conventions

- Work on a branch, not on `main`. Small commits with plain messages.
- Commits here use the GitHub no-reply identity, set in this repo's local git config. Leave it as it is: the repo is public and
  the machine's default author would publish its hostname.
- More than one agent may use this folder (Claude Code, Antigravity). Each takes its own branch, and two agents never edit the
  same files at the same time. Agents do not share memory or chat, so write decisions into the repo (this file or `docs/`).
- The 84-day plan lives only in `web/data.js`; rules that act on it live in `web/engine.js`.
  Change engine rules and add a test in `test/engine.test.js` in the same commit.
