# Doodle Party Play for tablets with an existing copy

[Download Doodle Party Play 1.3.0](https://github.com/dacronje-quant/kids-pictionary/raw/refs/heads/tablet-install-1.3.0/release/tablet/Doodle-Party-Play-1.3.0.apk) · [SHA-256](release/tablet/Doodle-Party-Play-1.3.0.apk.sha256)

Use this APK if the normal update reports a package conflict. On a Samsung tablet, open **My Files → Downloads**, tap **Doodle-Party-Play-1.3.0.apk**, then tap **Install**. Launch **Doodle Party Play**.

This build has the same game as v1.3.0 and installs alongside Doodle Party. The original app keeps its settings. Play starts with its own settings and needs future builds with the same application ID (`com.dacronje.kidspictionary.play`) and signing certificate for updates. The standard release continues to update the original app.

## Standard Doodle Party

An offline Android drawing game for 2–6 players, with a Free Draw studio for one. Designed for the Galaxy Tab S9 in landscape. No ads, accounts or internet permission.

[Download the signed v1.3.0 APK](https://github.com/dacronje-quant/kids-pictionary/releases/download/v1.3.0/kids-pictionary-s9.apk) · [Release notes](release/NOTES.md) · [SHA-256](release/kids-pictionary-s9.apk.sha256)

![Doodle Party home screen with the cat, rabbit, player count, Play and Free Draw](docs/home.png)

### Installing the game

Open the APK on Android 8.0 or later. If prompted, allow installation from the app you used to open the download.

- **From v1.2.0**, tap **Update**. Your player names and settings carry over.
- **From v1.1.0**, note down your player names and settings first. That build used a temporary signing key, so Android requires a one-time uninstall. Uninstalling clears your settings.

## A first game together

1. Choose **2–6 players** and tap **Play**. Tap **?** to see the steps in pictures.
2. Pass the tablet to the animal shown. While everyone else looks away, tap **I'm ready!** and choose one of two easy pictures. Tap **New pictures** for another pair.
3. Draw while friends guess out loud. **Hold to peek** shows the secret again. There is no clock or score.
4. Tap **Done!** to show the drawing and answer together. If you tapped too soon, **Keep drawing** brings the picture back. Pass the tablet to the next player.
5. After one turn each, open **Our pictures**. Tap any drawing to see it up close. Playing again or going home ends the gallery.

**Free Draw** lets a child draw alone. **Hide Guide** hides the tracing picture. **New Picture** changes it without erasing any strokes. Leaving Free Draw clears the picture.

Games started from the home screen keep **Draw**, **Rainbow**, **Erase** and **Undo** handy on the drawing board. Tap **More** for brush sizes, glow, fill, redo and clear.

## Game Setup

Open the gear to set names, animals, teams, rounds, timers and picture packs. You can also open Free Draw here with all the tools visible, including S Pen palm guard.

- **Everyone Plays** gives one star each to the artist and the first correct guesser. **Everyone Helped** gives just the artist one star.
- **2 Teams** works with 4–6 players. **3 Teams** needs 6 players. Tap a badge to move a player. Each team needs at least one member. The guessing team gets one star, or the artist's team gets one for **Everyone Helped**.
- Choose 1–3 rounds, a 60, 90 or 120 second timer, or **Chill** for unlimited time. Each player draws once per round. Passing the tablet hides the secret until the artist is ready.
- Pick one of two picture clues. There are 84 illustrations across Animals, Yummies, Nature, Things, Magic & Fun, and **Under the Sea**. Easy Kids selects simpler pictures. Use **Hold to Peek** to check the clue while drawing.
- Tap **Guessed It!** to award stars, continue drawing or choose **No Guess** to reveal the answer without points. Equal scores share a rank and all tied winners get crowns.
- Open **Drawing Gallery** from the podium before starting another game. Pictures stay in memory for that match. Only setup and sound preferences are saved on the device.

The board supports finger and S Pen input, pressure, palm guard, three line widths, 12 colors, rainbow and glow brushes, fill, erase, undo and redo. Undo includes Clear and keeps up to 30 actions within a 64 MiB history budget. Each new artist starts with a black marker and touch input enabled.

## Build and test

Building this branch produces Doodle Party Play. Use the [main branch](https://github.com/dacronje-quant/kids-pictionary) to build the standard package.

Use Node 22+, Python 3 with Pillow, Java 21, Gradle 8.8 and an Android SDK with platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` to the SDK directory.

```bash
./scripts/build-apk.sh
```

The build creates `dist/kids-pictionary-s9.apk`, verifies its Android signature and prints package metadata. Edit the game under `web/` and regenerate the tracked single-file WebView asset before committing. For browser tests, install Playwright for Python and its Chromium browser, or set `CHROMIUM_PATH` to an installed Chromium executable.

```bash
node scripts/build-web.mjs
python3 scripts/verify-game.py
gradle -p android lintRelease
```

## Signing updates

For a local build, the script reuses `android/signing.properties` or accepts an absolute `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_ALIAS` and `ANDROID_KEYSTORE_PASSWORD`. A clean development checkout creates a separate key with a random password. Back up both `android/keystore/doodle-party-release.jks` and `android/signing.properties` privately. Never commit or publish them.

An update to v1.2.0 or later needs the same private signing key, a higher version code and the same application ID. Update the version in `android/app/build.gradle.kts`. Before publishing, compare the certificate SHA-256 from `apksigner verify --print-certs` with `android/release-cert.sha256`.
