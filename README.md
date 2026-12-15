<h1 align="center">Plates 84</h1>
<p align="center"><b>84 days of lifting, swimming and cooking. One plate a day.</b><br>An offline Android app. No account, no ads, no internet permission.</p>

<p align="center">
  <a href="https://pallavlohan.github.io/plates-84/download/Plates-84-v1.5.apk"><img alt="Download APK" src="https://img.shields.io/badge/Download-APK-F0503C?style=for-the-badge"></a>
  <a href="https://Pallavlohan.github.io/plates-84/"><img alt="Live site" src="https://img.shields.io/badge/Website-live-5B95F9?style=for-the-badge"></a>
  <a href="https://Pallavlohan.github.io/plates-84/app/"><img alt="Try in browser" src="https://img.shields.io/badge/Try%20it-in%20browser-33C47A?style=for-the-badge"></a>
</p>

<p align="center">
  <img src="docs/assets/screens/today.png" width="19%" alt="Today">
  <img src="docs/assets/screens/player.png" width="19%" alt="Workout player">
  <img src="docs/assets/screens/plan.png" width="19%" alt="Plan">
  <img src="docs/assets/screens/fuel.png" width="19%" alt="Fuel">
  <img src="docs/assets/screens/me.png" width="19%" alt="Me">
</p>
<p align="center"><sub>Screens show sample data from a pretend day 30.</sub></p>

## What it is

Plates 84 turns an 84-day plan into an app that tells you what to do today. The plan has five training days a week (three gym, two pool), two rest-and-cook days, and one fixed menu. It runs on a 14-day A/B cycle in four phases: Learn (weeks 1 to 4), Build (5 to 7), Peak (8 to 11) and Test (week 12).

- **Four tabs.** Today (a week strip, what is up next and the day's checklist), Train (workouts, exercises, tools and guides), Food (today's meals, cook mode, the shopping list and the kitchen) and Progress (your bar, charts, records and badges).
- **Animated exercises.** 33 original animated figures with a human shape cover all 16 gym lifts, the warm-ups, the jumps, the swim and the stretches. The working muscle is highlighted.
- **Step-by-step guides.** Every lift has numbered steps, common mistakes, and a front-and-back muscle map that lights up the primary and secondary muscles. Open it from any exercise or mid-workout.
- **Automatic weights.** Double progression picks the next weight once every set reaches the top of the rep range. It logs weight, reps, reps in reserve and ankle pain, finds personal records, and runs the rest timer.
- **Fast set logging.** Every set sits in one table with last time's numbers beside it. Tick a set to log it and start the rest timer, which shrinks to a bar so you can keep typing. Warm-up sets are worked out for you and shown above the working sets.
- **Never lose your place.** Leave the workout mid-session and a bar above the tabs shows the clock and rest countdown; tap Resume to land back on the same exercise. The whole workout is one scrolling page with a jump bar, so you can log sets in any order, and on the keyboard Enter goes from weight to reps and logs the set.
- **Your own notes.** Pin a note to any lift (seat 4, pin 3, neutral grip). It shows above the sets every session and in the exercise guide.
- **Plate calculator.** Shows exactly which plates go on each side, for the plates-only leg press or any bar, in kg or lb.
- **History and records.** A summary after every session with volume against last time and a map of the muscles you trained. A workout log with time, sets, volume and PRs, and per-exercise charts of estimated max, heaviest weight, best set, volume or reps, in kg or lb.
- **Safety gates.** Jumps unlock after an ankle test. Sprints unlock after two easy jogs rated 1 out of 10 or less. Ankle and shoulder holds swap exercises for you.
- **Pool paces.** Enter your 200 m and 400 m times and it works out an easy pace and a test pace, then writes the sets.
- **Kitchen.** One menu of four meals, recipes, a cook mode with a minute-by-minute plan and timers, a container map, calculators and a shopping list. Batches resize for 4, 3 or 2 days.
- **Check-ins.** Every 14 days it reads the 7-day average weight and the waist, then suggests a rice change of 40 g a day (about 150 kcal). You tap Apply.
- **Game layer.** Checks and records add kilos to a barbell (20 to 200 kg, 15 levels), with streaks, 16 badges and a full-plate celebration.

## Install

1. Download `Plates-84-v1.5.apk` from the [download page](https://pallavlohan.github.io/plates-84/#get) on your phone.
2. Open it. Allow installs from your browser or Files app when Android asks.
3. Tap Install.

Or, with a phone plugged in: `adb install Plates-84-v1.5.apk`

Package `com.pallav.plates`, Android 7.0 (API 24) or newer. SHA-256 of the v1.5 APK:

```
fa4db966462781126ed18a104a19f7b5bed8ca0c0394a86a965420f48bdb6768
```

## Privacy

The manifest declares two offline permissions: vibration and notifications (for background rest and cook timer alerts). There is no internet permission, so the app cannot send anything anywhere. Data is stored on the phone, in web storage plus a state file in the app's private folder. **Progress → settings (the gear) → Back up your data** saves a JSON file you choose, and **Restore** loads it back. Uninstalling deletes the data.

## How it is built

A single-file offline web app (HTML, CSS and JavaScript, fonts embedded) runs inside a small native WebView activity. The native side adds only what a WebView lacks: vibration, background timer alarms/notifications, keep-awake, backup files, the back button and a durable state file.

```
web/        app source: data.js (the plan), engine.js (rules), rig.js (figures), ui-*.js (screens)
android/    WebView shell and Gradle project
tools/      build and test helpers
test/       engine unit tests, UI checks and a stress test over all 84 days
docs/       the project site (GitHub Pages) and a copy of the web app
```

### Build the web app

```bash
python3 tools/build.py        # writes dist/index.html
node test/engine.test.js      # engine tests, prints ALL OK
```

Open `dist/index.html` in a browser to use it on a desktop.

### Build the APK

You need JDK 17 or newer and the Android SDK with `platforms;android-35` and `build-tools;35.0.0`.

```bash
python3 tools/build.py
cp dist/index.html android/app/src/main/assets/index.html
cd android
echo "sdk.dir=/path/to/Android/sdk" > local.properties
./gradlew assembleRelease
```

Release builds are signed from `android/keystore.properties`, which is not in this repository. Without it Gradle builds an unsigned APK. To publish your own build, create a keystore with `keytool` and a `keystore.properties` with `storeFile`, `storePassword`, `keyAlias` and `keyPassword`.

## Note

Plates 84 is a personal training tool, not medical advice. Stop a lift if something hurts.

## Licence

[MIT](LICENSE)
