# Doodle Party

An offline Android drawing game for 2–6 players, with a Free Draw studio for one. Designed for the Galaxy Tab S9 in landscape. No ads, accounts or internet permission.

[Download the signed v1.2.0 APK](https://github.com/dacronje-quant/kids-pictionary/raw/refs/heads/main/release/kids-pictionary-s9.apk) · [Release notes](release/NOTES.md) · [SHA-256](release/kids-pictionary-s9.apk.sha256)

### Upgrading from v1.1.0

The original build used a temporary signing key. Android requires uninstalling v1.1.0 before installing v1.2.0. Note down any player names and settings you want to keep first. Uninstalling clears them.

Open the APK in My Files or your browser's downloads. If Android prompts you, allow installation from that app, then tap **Install**. Android 8.0 or later is required.

## How to play

- **Free Draw** opens the drawing board with an optional tracing guide from the selected pack. **Hide Guide** reveals the drawing alone. **New Picture** changes the guide without erasing any strokes. Leaving Free Draw clears the picture.
- **Everyone Plays** gives one star each to the artist and the first correct guesser. **Everyone Helped** gives just the artist one star.
- **2 Teams** works with 4–6 players. **3 Teams** needs 6 players. Tap a badge to move a player. Each team needs at least one member. The guessing team gets one star, or the artist's team gets one for **Everyone Helped**.
- Choose 1–3 rounds, a 60, 90 or 120 second timer, or **Chill** for unlimited time. Each player draws once per round. Passing the tablet hides the secret until the artist is ready.
- Pick one of two picture clues. There are 84 illustrations across Animals, Yummies, Nature, Things, Magic & Fun, and **Under the Sea**. Easy Kids selects simpler pictures. Use **Hold to Peek** to check the clue while drawing.
- Tap **Guessed It!** to award stars, continue drawing or choose **No Guess** to reveal the answer without points. Equal scores share a rank and all tied winners get crowns.
- Open **Drawing Gallery** from the podium before starting another game. Pictures stay in memory for that match. Only setup and sound preferences are saved on the device.

The board supports finger and S Pen input, pressure, palm guard, three line widths, 12 colors, rainbow and glow brushes, fill, erase, undo and redo. Undo includes Clear and keeps up to 30 actions within a 64 MiB history budget. Each new artist starts with a black marker and touch input enabled.

## Build and test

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

An update to v1.2.0 needs the same private signing key, a higher version code and the same application ID. Update the version in `android/app/build.gradle.kts`. Before publishing, compare the certificate SHA-256 from `apksigner verify --print-certs` with `android/release-cert.sha256`.

To publish an offline-signed APK, update the APK, checksum and notes in `release/` with the matching source on `main`. GitHub Actions checks the certificate, checksum, application ID, version format and bundled HTML, then publishes the matching release.

For automatic publication from a matching `v*` tag, configure the GitHub Actions secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_ALIAS` and `ANDROID_KEYSTORE_PASSWORD` using the release key. The workflow checks the certificate and tag. Without the keystore it produces an unsigned artifact for local signing and skips publication.
