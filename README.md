# Doodle Party — Kids 6-Player Pictionary

A 100% offline, kid-friendly drawing & guessing game built for the **Samsung Galaxy Tab S9** (Android 13–16, `arm64-v8a`, 120Hz landscape with finger and S Pen support). Zero ads, zero internet permission, zero reading required for picture clues.

## Features
- **2 to 6 Players** (defaults to 6 players ready to go!)
  - **Everyone Plays**: Each player takes turns drawing and earns +1 star for both artist and guesser.
  - **2 Teams** (4–6 players, auto-splits 3v3 for 6) & **3 Teams** (6 players, 2v2v2).
  - 12 cute inline SVG animal avatars, 8 player colors, custom names, saved locally on the tablet.
- **Modern Aurora Glass UI**
  - Bundled offline **Fredoka** and **Nunito** fonts (base64-inlined in the single-file bundle).
  - Sliding glider segmented controls, pop-up crayon tray, and smooth tactile transitions.
- **72 Illustrated Word Clues** across 5 packs (*Animals*, *Yummies*, *Nature*, *Things*, *Magic & Fun*) plus *Easy Kids* mode — every card has a hand-crafted SVG picture clue so young kids know what to draw.
- **Samsung Galaxy Tab S9 Optimized Drawing**
  - Smooth 120Hz coalesced pointer strokes with quadratic Bézier interpolation.
  - Velocity- and pressure-sensitive S Pen line width, side-button / eraser-end auto-erase, and an optional **S Pen Palm Guard** toggle to ignore resting palm touches.
  - 3 brush sizes, silky sub-stepped **Rainbow** brush, seamless buffered **Neon Glow** marker, scanline **Fill Bucket** with ripple effect, Eraser, 12 crayon colors, and 30-step **Undo & Redo** (including undoing accidental Clears).
- **Turn Flow & Celebrations**
  - Pass-the-tablet shield, 2 secret word choices, Hold-to-Peek word button during drawing, timer (`60s` / `90s` / `120s` / `∞ Chill`), Pause, Who Guessed It modal, multi-shape confetti celebration, sunburst top-3 podium with joyful ribbons for **all 6 players**, and a **Drawing Gallery** with a full-screen lightbox.
- **Offline & Plane-Ride Safe**: Pure Android `Activity` + single-file WebView bundle with **no `INTERNET` permission** and `FLAG_KEEP_SCREEN_ON`.

## Rebuilding the APK
Requires Node 22, Python 3 (with Pillow), Java 21, Gradle 8.8, and Android SDK (`platforms;android-35` + `build-tools;35.0.0`):

```bash
chmod +x scripts/build-apk.sh
./scripts/build-apk.sh
```

Output: `dist/kids-pictionary-s9.apk` (signed with v1/v2/v3 schemes and verified via `apksigner` & `aapt2`).

## Installing on Samsung Galaxy Tab S9
1. Download the latest signed APK directly on your tablet: [kids-pictionary-s9.apk](https://github.com/dacronje-quant/kids-pictionary/releases/latest/download/kids-pictionary-s9.apk) (or copy it via USB, Quick Share, or Google Drive).
2. Tap the APK in **My Files** or Chrome downloads.
3. If prompted, allow **Install unknown apps** for that app, then tap **Install**.
4. Open **Doodle Party** — it launches in full-screen landscape and rotates 180° cleanly when passed across the table!
