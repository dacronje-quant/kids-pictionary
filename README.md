# Doodle Party

An offline drawing and guessing game for 2–6 children, with a Free Draw page for one. Made for the Galaxy Tab S9 in landscape, for ages 4–10. No ads, accounts, tracking or internet permission.

![Doodle Party home screen](docs/home.jpg)

## Which app to install

Signed APKs are on the [Releases page](https://github.com/dacronje-quant/kids-pictionary/releases). There are two editions of the same game:

Install `Doodle-Party-Play-v…apk`, unless you prefer the plain Doodle Party name. You only need one.

**Version 2.1.0 uses a new signing key**, because the one for 2.0.0 was lost. Android cannot update an older copy with it. Uninstall the old Doodle Party or Doodle Party Play once, then install 2.1.0. Uninstalling clears saved names and settings. Updates after 2.1.0 install normally.

On the tablet, open **My Files → Downloads**, tap the APK, then **Install** or **Update**. If Android asks, allow My Files to install apps. Android 8.0 or later is needed.

## How to play

1. Tap **Play**, choose how many are playing, and tap an animal to change it.
2. Hand the tablet to the animal on the screen. Everyone else covers their eyes.
3. Tap one of the two secret pictures and start drawing. **Peek** shows it again for a moment.
4. Friends guess out loud. When someone gets it, tap **Got it!** and tap the animal who guessed.
5. The artist and the guesser each win a gold star. Tap **Next** to pass the tablet on.
6. After the last turn, see the winners and everyone's pictures.

| | |
| --- | --- |
| ![Choosing players](docs/players.jpg) | ![Whose turn it is](docs/turn.jpg) |
| ![Picking a secret picture](docs/pick.jpg) | ![The drawing board](docs/draw.jpg) |
| ![Who guessed it](docs/guess.jpg) | ![Stars flying to both players](docs/stars.jpg) |

![The winners](docs/winners.jpg)

**Stars:** a correct guess gives one star to the guesser and one to the artist. **We all did!** gives one to the artist. **Nobody this time** gives none. Nobody ever loses a star, and equal scores share a place. Turn stars off on the players screen for a game without scores.

**Tapped by mistake?** **Keep drawing** goes back to the picture. The back arrow on the Hooray screen returns the stars and asks again.

**Free Draw** is a blank page. **Trace a picture** adds an optional guide underneath.

## Game Setup

For names, two or three teams, 1–5 or 10 rounds, a 60, 90 or 120 second timer, 11 picture packs to switch on or off, and three levels: ★ ages 4–5, ★★ ages 6–7, ★★★ ages 8–10. Sound, spoken instructions and animation can each be switched off here.

**Choosing pictures:** tap a pack to switch it on or off, or tap **Choose** to switch single pictures. Your choice also applies to quick games and to tracing in Free Draw. Leave at least four on, or the game uses them all.

Spoken instructions use an English voice already stored on the tablet. If there is none, the Voice switch is hidden and the game plays without it.

## Drawing board

Crayon, rainbow, paint bucket, eraser, three line sizes and undo are always visible. **More** holds glow, redo, pen only and start again, which asks before wiping the page.

The S Pen draws thicker when pressed harder, and holding its button erases. While the pen is in use, fingers and palms are ignored. **Pen only** ignores them all the time.

## Build and test

Node 22+, Java 21, Gradle 8.13+, and an Android SDK with `platforms;android-36` and `build-tools;36.0.0`. Set `ANDROID_HOME`.

```bash
scripts/build-apk.sh                 # both apps
node scripts/build-web.mjs           # bundle web/ into the single page the app loads
python3 scripts/verify-game.py       # play the game in Chromium and check rules, drawing and layouts
gradle -p android lintStandardRelease
python3 scripts/generate-icons.py    # only after changing the icon artwork
```

The tests need [Playwright for Python](https://playwright.dev/python/) with Chromium. Set `CHROMIUM_PATH` to use another copy, and `ONLY=board,teams` to run some of the checks. Edit the game in `web/`, then commit the bundled page with it.

| File | What it holds |
| --- | --- |
| `web/js/avatars.js` | The twelve animals, their moods and poses |
| `web/js/words.js`, `web/js/pictures.js` | 300 illustrated clues |
| `web/js/canvas.js` | Drawing, undo, S Pen and palm rejection |
| `web/js/app.js` | Screens, turns, stars, teams and timers |
| `web/js/audio.js`, `web/js/effects.js` | Sounds, voice, confetti and flying stars |

## Signing updates

Both apps must be signed with the same private key as v2.1.0. Earlier versions used other keys. The SHA-256 of its certificate is in `android/release-cert.sha256`. An APK signed with any other key cannot update an installed app, so the build never creates a key and the release checks reject one that does not match.

Never commit the key or its password. Keep a private backup of `doodle-party-release.jks` and `signing.properties`: if both are lost, no further update is possible.

**To release through GitHub:** in the repository's **Settings → Secrets and variables → Actions**, add `ANDROID_KEYSTORE_BASE64` (the .jks file in base64), `ANDROID_KEYSTORE_ALIAS` and `ANDROID_KEYSTORE_PASSWORD`. Then push a tag that matches the version, such as `v2.2.0`. The workflow builds, signs, checks and publishes both APKs with checksums.

**To release from the computer that has the key:** put the two files back at `android/keystore/doodle-party-release.jks` and `android/signing.properties`, and run `scripts/build-apk.sh`. Copy the two APKs and `SHA256SUMS` from `dist/` to `release/signed/`, commit and push to `main`. The workflow checks and publishes them.

For the next version, raise `versionCode` and `versionName` in `android/app/build.gradle.kts`, and update `CHANGELOG.md` and `release/NOTES.md`.
