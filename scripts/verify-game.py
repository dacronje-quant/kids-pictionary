#!/usr/bin/env python3
"""Plays Doodle Party in a real browser and checks the rules, the drawing board and every layout.

    node scripts/build-web.mjs && python3 scripts/verify-game.py

Needs Playwright for Python with Chromium, or CHROMIUM_PATH. Screenshots go to test-results/.
"""
import hashlib
import json
import os
import random
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
GAME = (ROOT / "dist" / "kids-pictionary-standalone.html").as_uri()
OUT = ROOT / "test-results"
OUT.mkdir(exist_ok=True)
TAB_S9 = {"width": 1205, "height": 753}  # 2560 x 1600 at the tablet's default display size
CONFIG = "doodle_party_config_v1"

FAKE_VOICE = """window.said = []; window.DoodleVoice = {
  isReady: () => true, speak: (t) => window.said.push(t), stop: () => {} };"""


class Game:
    """One fresh install of the game."""

    def __init__(self, browser, size=TAB_S9, saved=None, motion=False, scale=1, hush=False):
        self.context = browser.new_context(viewport=size, has_touch=True, device_scale_factor=scale)
        store = {"doodle_party_motion_v1": "1" if motion else "0", **(saved or {})}
        self.context.add_init_script(
            "if (!sessionStorage.started) { sessionStorage.started = 1;"
            f"for (const [k, v] of Object.entries({json.dumps(store)})) localStorage.setItem(k, v); }}" + FAKE_VOICE)
        self.page = page = self.context.new_page()
        page.set_default_timeout(8000)
        self.errors, self.requests = [], []
        page.on("pageerror", lambda e: self.errors.append(str(e)))
        page.on("console", lambda m: self.errors.append(m.text) if m.type == "error" else None)
        page.on("request", lambda r: None if r.url.startswith(("file:", "data:", "blob:")) else self.requests.append(r.url))
        page.goto(GAME)
        page.wait_for_selector("body.loaded")
        if not hush:  # The double tap guard has its own test. Elsewhere it would only slow things down.
            page.add_style_tag(content="body.hush #app, body.hush .modal { pointer-events: auto !important; }")

    def tap(self, selector):
        self.page.locator(selector).first.tap()

    def on(self, screen):
        self.page.wait_for_selector(f"#screen-{screen}.active")

    def text(self, selector):
        return self.page.inner_text(selector).strip()

    def shown(self, selector):
        # Let the screen change reach the display and finish, however slow the computer is.
        self.page.evaluate("""async () => {
            const frame = () => new Promise((done) => requestAnimationFrame(done));
            await frame(); await frame();
            const moving = document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => {}));
            await Promise.race([Promise.all(moving), new Promise((done) => setTimeout(done, 1500))]);
            await frame();
        }""")
        return self.page.is_visible(selector)

    def back(self):
        return self.page.evaluate("handleAndroidBack()")

    def saved(self):
        return self.page.evaluate(f"JSON.parse(localStorage.getItem('{CONFIG}'))")

    def ink(self):
        url = self.page.evaluate("document.querySelector('#draw-canvas').toDataURL()")
        return hashlib.sha256(url.encode()).hexdigest()

    def pixel(self, x, y):
        """Color at a page position given in CSS pixels from the canvas corner."""
        return tuple(self.page.evaluate(
            "([x, y]) => { const c = document.querySelector('#draw-canvas'), d = c.width / c.clientWidth;"
            "return [...c.getContext('2d').getImageData(x * d, y * d, 1, 1).data].slice(0, 3); }", [x, y]))

    def pointer(self, *events):
        """Events are (type, id, kind, x, y, pressure, buttons) from the canvas corner."""
        self.page.evaluate("""events => {
            const c = document.querySelector('#draw-canvas'), r = c.getBoundingClientRect();
            for (const [type, id, kind, x, y, pressure = .5, buttons = 1] of events)
              c.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: kind, clientX: r.x + x, clientY: r.y + y,
                pressure, buttons, button: buttons === 32 ? 5 : 0, bubbles: true, cancelable: true }));
        }""", [list(e) for e in events])

    def line(self, x0, y0, x1, y1, kind="touch", pointer=1, pressure=0.5, buttons=1, steps=6):
        points = [(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps) for i in range(steps + 1)]
        self.pointer(("pointerdown", pointer, kind, *points[0], pressure, buttons),
                     *[("pointermove", pointer, kind, *p, pressure, buttons) for p in points[1:]],
                     ("pointerup", pointer, kind, *points[-1], 0, 0))

    def start_quick(self, players):
        self.tap("#home-play")
        self.tap(f"#quick-count [data-value='{players}']")
        self.tap("#btn-quick")
        self.on("pass")

    def to_board(self):
        self.tap("#btn-pass-ready")
        self.on("pick")
        word = self.text(".word-card b")
        self.tap(".word-card")
        self.on("draw")
        return word

    def scores(self):
        return [int(t) for t in self.page.locator("#scoreboard .star-count b").all_text_contents()]

    def close(self, name):
        assert not self.errors, f"{name}: {self.errors}"
        assert not self.requests, f"{name}: the game tried to use the network: {self.requests}"
        self.context.close()


def check_library(browser):
    g = Game(browser)
    info = g.page.evaluate("""() => WORDS.map((w) => {
        const doc = new DOMParser().parseFromString(w.svg, 'image/svg+xml');
        return { id: w.id, word: w.word, pack: w.category, level: w.level,
                 ok: !doc.querySelector('parsererror'), parts: doc.querySelectorAll('path,circle,ellipse,rect,line,polygon,polyline').length };
    })""")
    packs = g.page.evaluate("WORD_CATEGORIES.map((c) => c.id)")
    assert len(info) >= 200, len(info)
    assert len({w["id"] for w in info}) == len({w["word"].lower() for w in info}) == len(info)
    assert all(w["ok"] and w["parts"] >= 2 and w["level"] in (1, 2, 3) for w in info), [w for w in info if not w["ok"] or w["parts"] < 2]
    assert {w["pack"] for w in info} == set(packs) - {"all"} and len(packs) == 12
    assert len(g.page.evaluate("AVATARS.map((a) => a.id)")) == 12
    counts = {p: sum(w["pack"] == p for w in info) for p in packs[1:]}
    g.close("library")
    print(f"OK {len(info)} unique illustrated clues in {len(counts)} packs {counts}")


def check_quick_games(browser):
    """2 to 6 players, every kind of result, against an independent score sheet."""
    for n in range(2, 7):
        g = Game(browser)
        g.start_quick(n)
        stars = [0] * n
        words = []
        for turn in range(n):
            assert g.page.locator(".progress span").count() == n
            words.append(g.to_board())
            assert not g.shown("#timer") and not g.shown("#btn-guide")
            g.line(100 + turn * 40, 120, 500, 300)
            g.tap("#btn-got-it")
            g.on("guess")
            names = g.page.locator(".guess-card > b").all_text_contents()
            artist = g.saved()["players"][turn]["name"]
            assert len(names) == n - 1 and artist not in names, (artist, names)
            assert g.shown("#btn-everyone") == (n > 2)
            kind = (turn + n) % 3
            if kind == 0 or (kind == 1 and n == 2):
                g.tap(".guess-card:last-child")
                g.on("cheer")
                guesser = [i for i in range(n) if i != turn][-1]
                stars[turn] += 1
                stars[guesser] += 1
                assert g.page.locator("#screen-cheer .cheer-side .star-count").count() == 2
            elif kind == 1:
                g.tap("#btn-everyone")
                g.on("cheer")
                stars[turn] += 1
                assert g.page.locator("#screen-cheer .cheer-side .star-count").count() == 1
            else:
                g.tap("#btn-nobody")
                g.on("cheer")
                assert g.page.locator("#screen-cheer .cheer-side .star-count").count() == 0
            assert g.scores() == stars, (n, turn, g.scores(), stars)
            assert g.text("#cheer-word") == words[-1]
            g.tap("#btn-next")
        g.on("podium")
        places = [1 + sum(s > own for s in stars) for own in stars]
        for place in (1, 2, 3):
            assert g.page.locator(f"#podium .place-{place}").count() == places.count(place), (n, stars)
        on_stage = g.page.locator("#podium .step").count()
        assert on_stage + g.page.locator("#podium-friends .friend").count() == n, "Everyone is celebrated"
        g.tap("#btn-gallery")
        g.on("gallery")
        assert g.page.locator(".hang b").all_text_contents() == words
        g.close(f"{n} players")
    print("OK quick games with 2, 3, 4, 5 and 6 players, all scores, places, answers and galleries")


def check_mistakes(browser):
    """Wrong taps never cost a drawing or leave a wrong score."""
    g = Game(browser)
    g.start_quick(3)
    g.to_board()
    g.line(100, 100, 400, 260)
    drawing = g.ink()
    g.tap("#btn-got-it")
    g.tap("#btn-keep-drawing")
    g.on("draw")
    assert g.ink() == drawing, "Keep drawing keeps the picture"
    g.tap("#btn-got-it")
    assert g.back() and g.shown("#screen-draw.active") and g.ink() == drawing
    g.tap("#btn-got-it")
    g.tap(".guess-card:nth-child(1)")
    g.on("cheer")
    assert g.scores() == [1, 1, 0]
    g.tap("#btn-fix")
    g.on("guess")
    g.tap(".guess-card:nth-child(2)")
    g.on("cheer")
    assert g.scores() == [1, 0, 1], "Choosing again moves the star"
    assert g.back()
    g.on("guess")
    g.tap("#btn-nobody")
    g.on("cheer")
    assert g.scores() == [0, 0, 0], "Stars can be taken back"
    g.tap("#btn-next")
    # Skipping asks first, scores nothing and leaves no empty picture.
    g.tap("#btn-skip")
    g.tap("#ask-no")
    assert "Puppy" in g.text("#pass-title")
    for name in ("Puppy", "Bunny"):
        assert name in g.text("#pass-title")
        g.tap("#btn-skip")
        g.tap("#ask-yes")
    g.on("podium")
    assert g.text("#podium-title") == "Everybody wins!"
    g.tap("#btn-gallery")
    assert g.page.locator(".hang").count() == 1
    g.tap(".hang")
    assert g.shown("#modal-picture.open") and g.back() and not g.shown("#modal-picture.open")
    assert g.back() and g.shown("#screen-podium.active")
    g.tap("#screen-podium [data-finish]")
    g.tap("#ask-no")
    assert g.shown("#screen-podium.active")
    assert g.back()
    g.tap("#ask-yes")
    g.on("home")
    assert g.back() is False, "Back on the first screen belongs to Android"
    # Leaving in the middle of a game always asks.
    g.start_quick(2)
    assert g.back() and g.shown("#modal-ask.open") and g.back() and not g.shown("#modal-ask.open")
    g.tap("#btn-pass-ready")
    assert g.back() and g.shown("#modal-ask.open")
    g.tap("#ask-yes")
    g.on("home")
    for button in ("#home-play", "#home-setup"):
        g.tap(button)
        assert g.back() and g.shown("#screen-home.active")
    # A whole game skipped has no pictures, and says so.
    g.start_quick(2)
    for _ in range(2):
        g.tap("#btn-skip")
        g.tap("#ask-yes")
    g.tap("#btn-gallery")
    g.page.wait_for_selector(".no-pictures")
    g.close("mistakes")
    print("OK keep drawing, choosing again, skipped turns, leaving and Android Back on every screen")


def check_rounds(browser):
    """The longest game: ten rounds, every turn counted, every picture kept."""
    g = Game(browser)
    g.tap("#home-setup")
    assert g.page.locator("#setup-rounds button").all_text_contents() == ["1", "2", "3", "4", "5", "10"]
    g.tap("#setup-count [data-value='2']")
    g.tap("#setup-rounds [data-value='10']")
    g.tap("#btn-start-game")
    for turn in range(20):
        g.on("pass")
        assert g.text(".progress em") == f"{turn // 2 + 1}/10"
        g.to_board()
        g.line(100, 100, 300, 120 + turn * 9)
        g.tap("#btn-got-it")
        g.tap(".guess-card")
        g.on("cheer")
        g.tap("#btn-next")
    g.on("podium")
    g.tap("#btn-gallery")
    g.on("gallery")
    assert g.page.locator(".hang").count() == 20
    g.page.locator(".hang").last.scroll_into_view_if_needed()
    g.page.wait_for_function("(() => { const i = [...document.querySelectorAll('.hang img')].at(-1); return i.complete && i.naturalWidth > 0; })()")
    g.close("rounds")
    print("OK a ten round game counts every turn and keeps every picture")


def check_double_taps(browser):
    g = Game(browser, motion=True, hush=True)
    box = g.page.locator("#home-play").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    g.page.touchscreen.tap(x, y)
    g.page.touchscreen.tap(x, y)
    g.page.wait_for_timeout(200)
    assert g.shown("#screen-players.active")
    g.tap("#btn-quick")
    g.on("pass")
    box = g.page.locator("#btn-pass-ready").bounding_box()
    for _ in range(4):
        g.page.touchscreen.tap(box["x"] + 30, box["y"] + 20)
    g.page.wait_for_timeout(700)
    assert not g.shown("#screen-draw.active"), "Hammering one button must not run through several screens"
    g.close("double taps")
    print("OK double taps do not skip screens")


def check_stars_off(browser):
    g = Game(browser)
    g.tap("#home-play")
    g.tap("#quick-stars")
    assert g.saved()["stars"] is False
    g.tap("#quick-count [data-value='2']")
    g.tap("#btn-quick")
    for _ in range(2):
        g.to_board()
        g.tap("#btn-got-it")
        g.tap(".guess-card")
        g.on("cheer")
        assert not g.shown("#scoreboard") and not g.page.locator("#screen-cheer .cheer-side .star-count").count()
        g.tap("#btn-next")
    g.on("gallery")
    assert not g.shown("#btn-winners")
    g.close("stars off")
    print("OK a game without stars goes straight to the pictures")


def check_teams(browser):
    g = Game(browser)
    g.tap("#home-setup")
    g.tap("#setup-count [data-value='3']")
    assert g.page.is_disabled("#setup-mode [data-value='teams2']")
    g.tap("#setup-count [data-value='6']")
    g.tap("#setup-mode [data-value='teams3']")
    assert g.page.locator(".player-team").count() == 6
    g.tap(".player-card:nth-child(1) .player-team")
    g.tap(".player-card:nth-child(4) .player-team")
    assert g.page.is_disabled("#btn-start-game") and "Team Sun needs a player" in g.text("#setup-hint")
    g.tap("#setup-mode [data-value='teams2']")
    g.tap("#setup-mode [data-value='teams3']")
    g.tap("#btn-start-game")
    # Three teams, two stars each: a three way tie.
    for turn in range(6):
        g.to_board()
        g.tap("#btn-got-it")
        assert g.page.locator(".guess-card").count() == 3
        g.tap(f".guess-card:nth-child({turn % 3 + 1})")
        g.on("cheer")
        assert sum(g.scores()) == turn + 1
        g.tap("#btn-next")
    g.on("podium")
    assert g.text("#podium-title") == "Everybody wins!" and g.page.locator("#podium .place-1").count() == 3
    # Play again keeps the teams. Two teams, "we all did" goes to the artist's team.
    g.tap("#screen-podium [data-finish]")
    g.tap("#ask-yes")
    g.tap("#home-setup")
    g.tap("#setup-count [data-value='4']")
    assert g.saved()["mode"] == "teams2"
    g.tap("#btn-start-game")
    for turn in range(4):
        g.to_board()
        g.tap("#btn-got-it")
        g.tap("#btn-everyone" if turn < 3 else "#btn-nobody")
        g.on("cheer")
        g.tap("#btn-next")
    g.on("podium")
    assert g.text("#podium-title") == "Team Sun wins!", g.text("#podium-title")
    assert g.page.locator("#podium .place-1 .animal").count() == 2 and g.page.locator("#podium .place-2").count() == 1
    g.tap("#screen-podium [data-again]")
    g.on("pass")
    g.close("teams")
    print("OK two and three teams, empty team warning, team stars and a three way tie")


def check_timer(browser):
    g = Game(browser)
    g.page.clock.install()
    g.tap("#home-setup")
    g.tap("#setup-count [data-value='2']")
    g.tap("#setup-timer [data-value='60']")
    g.tap("#btn-start-game")

    def later(seconds):
        g.page.clock.run_for(seconds * 1000)

    def left():
        return int(g.page.text_content("#timer-text"))
    g.tap("#btn-pass-ready")
    g.tap(".word-card")
    later(1)
    g.on("draw")
    start = left()
    later(10)
    assert start - left() == 10, (start, left())
    g.tap("#btn-pause")
    held = left()
    later(20)
    assert left() == held and g.shown("#paused.open"), "Pause stops the clock"
    g.tap("#btn-resume")
    later(3)
    assert held - left() == 3
    g.page.evaluate("pauseDoodleParty()")  # The app goes to the background.
    held = left()
    later(30)
    assert left() == held and g.shown("#paused.open")
    g.tap("#btn-resume")
    assert g.back() and g.shown("#modal-ask.open")
    held = left()
    later(30)
    assert left() == held, "Questions stop the clock"
    g.tap("#ask-no")
    g.tap("#btn-got-it")
    later(30)
    g.tap("#btn-keep-drawing")
    assert held - left() <= 1
    later(60)
    g.on("guess")
    assert "Time's up" in g.text("#guess-title") and not g.shown("#btn-keep-drawing")
    assert g.back() and g.shown("#screen-guess.active")
    g.tap(".guess-card")
    later(1)
    g.on("cheer")
    assert g.scores() == [1, 1]
    g.close("timer")
    print("OK timed rounds, pause, background pause, questions and time running out")


def check_clues(browser):
    """No picture comes back until its whole set has been shown, even after closing the game."""
    g = Game(browser)
    easy = set(g.page.evaluate("WORDS.filter((w) => w.level === 1).map((w) => w.word)"))
    seen = []
    g.start_quick(2)
    g.tap("#btn-pass-ready")
    seen += g.page.locator(".word-card b").all_text_contents()
    while len(seen) < 60:
        g.tap("#btn-new-cards")
        seen += g.page.locator(".word-card b").all_text_contents()
    g.page.reload()
    g.page.wait_for_selector("body.loaded")
    g.start_quick(2)
    g.tap("#btn-pass-ready")
    seen += g.page.locator(".word-card b").all_text_contents()
    while len(seen) < len(easy) - 1:
        g.tap("#btn-new-cards")
        seen += g.page.locator(".word-card b").all_text_contents()
    assert len(set(seen)) == len(seen) and set(seen) <= easy, "Repeated or off-level clue"
    for _ in range(4):  # Past the end of the set: starts over, still two different cards.
        g.tap("#btn-new-cards")
        pair = g.page.locator(".word-card b").all_text_contents()
        assert len(set(pair)) == 2 and set(pair) <= easy
    # Every pack and level can deal.
    for pack in g.page.evaluate("WORD_CATEGORIES.map((c) => c.id)"):
        for level in range(4):
            g.page.evaluate(f"""([pack, level]) => {{ const c = JSON.parse(localStorage.getItem('{CONFIG}'));
                const off = WORDS.filter((w) => pack !== 'all' && w.category !== pack).map((w) => w.id);
                Object.assign(c, {{ off, level, playerCount: 2, mode: 'solo' }}); localStorage.setItem('{CONFIG}', JSON.stringify(c)); }}""", [pack, level])
            g.page.reload()
            g.page.wait_for_selector("body.loaded")
            g.tap("#home-setup")
            on = g.page.locator("#setup-pack [aria-pressed=true]").evaluate_all("(all) => all.map((b) => b.dataset.value)")
            assert on == [pack] or (pack == "all" and len(on) == 12), (pack, level, on)
            g.tap("#btn-start-game")
            g.tap("#btn-pass-ready")
            g.on("pick")
            names = g.page.locator(".word-card b").all_text_contents()
            info = g.page.evaluate("(names) => WORDS.filter((w) => names.includes(w.word)).map((w) => [w.category, w.level])", names)
            assert len(set(names)) == 2 and all(pack in ("all", c) for c, _ in info), (pack, level, names)
    g.close("clues")
    print(f"OK {len(seen)} easy clues dealt without a repeat across a restart, and every pack at every level")


def check_pictures(browser):
    """Packs and single pictures switch on and off, are remembered, and are never dealt while off."""
    g = Game(browser)

    def pack(name, where="setup-pack"):
        return g.page.get_attribute(f"#{where} [data-value={name}]", "aria-pressed")

    def dealt(times):
        names = set()
        for _ in range(times):
            names |= set(g.page.locator(".word-card b").all_text_contents())
            g.tap("#btn-new-cards")
        return names

    g.tap("#home-setup")
    g.on("setup")
    assert pack("all") == pack("dinos") == "true" and g.text("#btn-pictures b") == "300 on"
    g.tap("#setup-pack [data-value=dinos]")
    assert pack("dinos") == "false" and pack("all") == "mixed" and pack("food") == "true"
    g.tap("#setup-pack [data-value=dinos]")
    assert pack("dinos") == pack("all") == "true"
    # Everything off warns, and the game still has pictures.
    g.tap("#setup-pack [data-value=all]")
    assert pack("all") == pack("food") == "false" and "at least 4" in g.text("#setup-hint")
    g.tap("#btn-start-game")
    g.tap("#btn-pass-ready")
    assert g.page.locator(".word-card").count() == 2
    g.tap("#screen-pick [data-exit]")
    g.tap("#ask-yes")
    # Five pictures out of two packs, chosen one by one.
    g.tap("#home-setup")
    g.on("setup")
    g.tap("#btn-pictures")
    g.on("pictures")
    picked = {"space": ["rocket", "earth", "rover"], "food": ["soup", "sushi"]}
    for name, ids in picked.items():
        g.tap(f"#picture-tabs [data-value={name}]")
        for i in ids:
            g.tap(f"#picture-grid [data-id={i}]")
        assert pack(name, "picture-tabs") == "mixed"
    assert g.text("#pictures-count") == "5 of 300 pictures on"
    # Tapping a picture far down the list keeps its place.
    g.tap("#picture-tabs [data-value=home]")
    g.page.locator("#picture-grid button").last.tap()
    place = g.page.evaluate("document.querySelector('#picture-grid').scrollTop")
    g.page.locator("#picture-grid button").last.tap()
    assert place > 0 and g.page.evaluate("document.querySelector('#picture-grid').scrollTop") == place
    assert g.back() and g.shown("#screen-setup.active") and g.text("#btn-pictures b") == "5 on"
    g.page.reload()
    g.page.wait_for_selector("body.loaded")
    want = set(g.page.evaluate("(ids) => WORDS.filter((w) => ids.includes(w.id)).map((w) => w.word)", sum(picked.values(), [])))
    g.tap("#home-setup")
    g.on("setup")
    assert pack("space") == pack("food") == "mixed" and pack("home") == "false"
    g.tap("#btn-start-game")
    g.tap("#btn-pass-ready")
    assert dealt(12) == want
    g.tap("#screen-pick [data-exit]")
    g.tap("#ask-yes")
    # Quick games and tracing follow the same choice.
    g.start_quick(2)
    g.tap("#btn-pass-ready")
    assert dealt(12) == want
    g.tap("#screen-pick [data-exit]")
    g.tap("#ask-yes")
    g.tap("#home-free")
    g.tap("#btn-guide")
    for _ in range(8):
        assert g.page.get_attribute("#trace-guide", "data-word") in want
        g.tap("#btn-new-guide")
    assert g.back()
    # One button for the whole pack.
    g.tap("#home-setup")
    g.on("setup")
    g.tap("#btn-pictures")
    g.on("pictures")
    g.tap("#picture-tabs [data-value=space]")
    assert g.text("#btn-pack-all") == "Turn on all Space"
    g.tap("#btn-pack-all")
    assert pack("space", "picture-tabs") == "true" and g.text("#btn-pack-all") == "Turn off all Space"
    g.tap("#btn-pack-all")
    assert pack("space", "picture-tabs") == "false" and "at least 4" in g.text("#pictures-count")
    g.tap("#btn-pictures-back")
    g.on("setup")
    g.close("pictures")
    print("OK packs and single pictures switch on and off, are remembered, and are never dealt while off")


def check_upgrade(browser):
    """Settings written by v1.3.0 survive the update."""
    old = {"playerCount": 5, "quickCount": 3, "mode": "teams2", "timerSeconds": 120, "rounds": 3, "pack": "things", "players": [
        {"id": 0, "name": "Maya", "avatarId": "owl", "colorId": "teal", "team": 1},
        {"id": 1, "name": "Åsa <b>", "avatarId": "owl", "colorId": "berry", "team": 0},
        *[{"id": i, "name": n, "avatarId": a, "colorId": "sky", "team": i % 2} for i, n, a in ((2, "Bunny", "bunny"), (3, "Foxy", "fox"), (4, "Teddy", "bear"), (5, "Dino", "dino"))]]}
    g = Game(browser, saved={CONFIG: json.dumps(old), "doodle_party_muted_v1": "1"})
    assert g.page.get_attribute("#home-mute", "aria-pressed") == "false", "Mute is remembered"
    g.tap("#home-setup")
    assert [i.input_value() for i in g.page.locator(".player-card input").all()] == ["Maya", "Åsa <b>", "Bunny", "Foxy", "Teddy"]

    def packs_on(game):
        return game.page.locator("#setup-pack [aria-pressed=true]").evaluate_all("(all) => all.map((b) => b.dataset.value)")

    def chosen(group):
        return g.page.get_attribute(f"#{group} [aria-pressed=true]", "data-value")
    assert [chosen(x) for x in ("setup-count", "setup-mode", "setup-timer", "setup-rounds", "setup-stars")] == ["5", "teams2", "120", "3", "true"]
    assert packs_on(g) == ["home"]
    g.page.locator(".player-card input").nth(1).fill("Leo")
    g.tap("#screen-setup [data-go-home]")
    g.tap("#home-play")
    assert chosen("quick-count") == "3"
    assert len({p["avatarId"] for p in g.saved()["players"]}) == 6, "No two players share an animal in a quick game"
    before = g.saved()["players"][0]
    g.tap(".cast-member")
    after = g.saved()["players"][0]
    assert after["avatarId"] != before["avatarId"] and after["name"] == "Maya" and g.saved()["players"][1]["name"] == "Leo"
    g.close("upgrade")
    for pack, level in (("easy", "1"), ("magic", "0"), ("shapes", "0")):
        g = Game(browser, saved={CONFIG: json.dumps({**old, "pack": pack})})
        g.tap("#home-setup")
        assert chosen("setup-level") == level
        assert packs_on(g) == ["fantasy"] if pack == "magic" else len(packs_on(g)) == 12, (pack, packs_on(g))
        g.close("upgrade")
    for broken in ("", "null", "{}", "[1]", '{"players": 3}', "not json"):
        g = Game(browser, saved={CONFIG: broken})
        g.start_quick(2)
        g.close("broken settings")
    print("OK v1.3.0 names, teams, timers, packs and mute carry over, and damaged settings are ignored")


def check_board(browser):
    for scale in (1, 2.125):
        g = Game(browser, scale=scale)
        g.tap("#home-free")
        g.on("draw")
        assert not g.shown("#btn-got-it") and not g.shown("#btn-peek") and not g.shown("#trace-guide")
        blank = g.ink()
        black, white = (30, 36, 51), (255, 255, 255)
        # Lines reach the pen tip, and undo and redo restore every pixel.
        g.line(100, 100, 400, 100, steps=1)
        assert g.pixel(398, 100) == black
        first = g.ink()
        g.tap("[data-tool=rainbow]")
        g.line(100, 200, 400, 260)
        g.tap(".crayon:nth-child(9)")
        g.tap("#tool-more")
        g.tap("[data-tool=glow]")
        assert not g.shown("#more-tools")
        g.line(450, 150, 700, 300)
        r, gr, b = g.pixel(575, 225)
        assert min(r, gr, b) > 235, "Glow has a bright core"
        third = g.ink()
        assert len({blank, first, third}) == 3
        g.tap("#tool-undo")
        g.tap("#tool-undo")
        assert g.ink() == first
        g.tap("#tool-undo")
        assert g.ink() == blank and g.page.is_disabled("#tool-undo")
        for _ in range(3):
            g.tap("#tool-more")
            g.tap("#tool-redo")
            g.tap("#tool-dismiss")
        assert g.ink() == third
        # Wiping the page asks first and can still be undone.
        g.tap("#tool-more")
        g.tap("#tool-clear")
        g.tap("#ask-no")
        assert g.ink() == third
        g.tap("#tool-more")
        g.tap("#tool-clear")
        g.tap("#ask-yes")
        assert g.ink() == blank
        g.tap("#tool-undo")
        assert g.ink() == third
        # Paint stays inside a closed shape and meets its outline.
        g.tap("#tool-more")
        g.tap("#tool-clear")
        g.tap("#ask-yes")
        g.tap(".crayon:nth-child(11)")
        for a, b_ in (((200, 200), (400, 200)), ((400, 200), (400, 400)), ((400, 400), (200, 400)), ((200, 400), (200, 200))):
            g.line(*a, *b_)
        g.tap(".crayon:nth-child(1)")
        g.tap("[data-tool=fill]")
        g.line(300, 300, 300, 300)
        red = (244, 63, 78)
        assert g.pixel(300, 300) == red and g.pixel(395, 215) in (red, black) and g.pixel(500, 300) == white
        rim = [g.pixel(x, 300) for x in range(205, 216)]
        assert all(sum(p) < 600 for p in rim), f"Pale rim beside the outline: {rim}"
        g.tap("[data-tool=eraser]")
        g.line(300, 300, 320, 300)
        assert g.pixel(310, 300) == white
        g.close("board")

    g = Game(browser)
    g.tap("#home-free")
    # S Pen: harder presses draw wider lines, and its button erases.
    def width(y):
        return sum(g.pixel(300, v) != (255, 255, 255) for v in range(y - 40, y + 40))
    g.line(100, 100, 500, 100, kind="pen", pressure=0.15)
    g.line(100, 200, 500, 200, kind="pen", pressure=0.95)
    assert width(200) > width(100) * 1.8, (width(100), width(200))
    g.line(250, 200, 350, 200, kind="pen", buttons=32)
    assert g.pixel(300, 200) == (255, 255, 255)
    # A palm resting while the pen is in use leaves nothing.
    now = g.ink()
    g.line(500, 400, 700, 500, kind="touch", pointer=7)
    assert g.ink() == now, "Palm drew while the pen was in use"
    g.page.wait_for_timeout(1300)
    g.line(500, 400, 700, 500, kind="touch", pointer=7)
    assert g.ink() != now, "Fingers work again after the pen is put down"
    # A palm that lands just before the pen is wiped away, and the pen takes over.
    g.tap("#tool-undo")
    g.pointer(("pointerdown", 7, "touch", 500, 400), ("pointermove", 7, "touch", 560, 440))
    g.pointer(("pointerdown", 8, "pen", 100, 300), ("pointermove", 8, "pen", 300, 300), ("pointerup", 8, "pen", 300, 300),
              ("pointermove", 7, "touch", 600, 480), ("pointerup", 7, "touch", 600, 480))
    assert g.pixel(530, 420) == (255, 255, 255) and g.pixel(200, 300) != (255, 255, 255)
    g.tap("#tool-undo")
    assert g.ink() == now
    # A second finger does not break the first line. Android cancelling a palm leaves no mark.
    g.page.wait_for_timeout(1300)
    g.pointer(("pointerdown", 1, "touch", 100, 450), ("pointerdown", 2, "touch", 600, 100), ("pointermove", 2, "touch", 700, 100),
              ("pointermove", 1, "touch", 300, 450), ("pointerup", 2, "touch", 700, 100), ("pointerup", 1, "touch", 300, 450))
    assert g.pixel(200, 450) != (255, 255, 255) and g.pixel(650, 100) == (255, 255, 255)
    now = g.ink()
    g.pointer(("pointerdown", 1, "touch", 600, 300), ("pointermove", 1, "touch", 650, 320), ("pointercancel", 1, "touch", 650, 320))
    assert g.ink() == now
    g.tap("#tool-more")
    g.tap("#tool-pen")
    g.line(500, 400, 700, 500, kind="touch")
    assert g.ink() == now, "Pen only ignores fingers"
    # Changing the window keeps the picture, its shape and its undo history.
    for size in ((760, 700), (1000, 500), (700, 1100), (1205, 753)):
        g.page.set_viewport_size({"width": size[0], "height": size[1]})
        g.page.wait_for_timeout(120)
        shape = g.page.evaluate("(() => { const c = document.querySelector('#draw-canvas'), r = c.getBoundingClientRect(); return [r.width / r.height, c.width / c.height]; })()")
        assert abs(shape[0] - shape[1]) < 0.02, shape
    assert g.ink() == now
    for _ in range(4):
        g.tap("#tool-undo")
    assert g.page.is_disabled("#tool-undo")
    g.close("pen")

    # Tracing guides are optional and never touch the drawing.
    g = Game(browser)
    g.tap("#home-free")
    g.line(100, 100, 300, 200)
    now = g.ink()
    g.tap("#btn-guide")
    assert g.shown("#trace-guide svg")
    words = set()
    for _ in range(12):
        words.add(g.page.get_attribute("#trace-guide", "data-word"))
        g.tap("#btn-new-guide")
    assert len(words) == 12 and g.ink() == now
    g.tap("#btn-guide")
    assert not g.shown("#trace-guide") and not g.shown("#btn-new-guide")
    assert g.back() and g.shown("#modal-ask.open")
    g.tap("#ask-yes")
    g.tap("#home-free")
    assert g.page.is_disabled("#tool-undo")
    assert g.back() and g.shown("#screen-home.active"), "Nothing drawn, nothing to ask"
    g.close("free draw")
    print("OK brushes, fill, eraser, exact undo and redo, safe wipe, pen pressure, palm rejection, resizing and tracing")


def check_secret(browser):
    """The secret is only visible on purpose, and the voice never gives it away."""
    g = Game(browser)
    g.start_quick(3)
    word = g.to_board()
    peek = "#peek-card.open"
    g.page.dispatch_event("#btn-peek", "pointerdown")
    assert g.shown(peek) and g.text("#peek-card b") == word
    g.page.wait_for_timeout(600)
    g.page.dispatch_event("#btn-peek", "pointerup")
    g.page.wait_for_timeout(300)
    assert not g.shown(peek), "Letting go hides it"
    g.page.dispatch_event("#btn-peek", "pointerdown")
    g.page.dispatch_event("#btn-peek", "pointerup")
    assert g.shown(peek)
    g.page.wait_for_timeout(2400)
    assert not g.shown(peek), "A quick tap hides itself"
    g.page.dispatch_event("#btn-peek", "pointerdown")
    g.tap("#btn-got-it")
    g.page.wait_for_timeout(200)
    assert not g.shown(peek)
    said = g.page.evaluate("said")
    assert said and not any(word.lower() in s.lower() for s in said), said
    g.tap(".guess-card")
    g.on("cheer")
    assert word in g.page.evaluate("said.at(-1)")
    g.page.evaluate("said.length = 0")
    assert g.back() and g.back()
    g.tap("#btn-draw-home")
    g.tap("#ask-yes")
    # Voice, sound and animation each have a switch.
    g.tap("#home-setup")
    g.tap("#switch-voice")
    g.page.evaluate("said.length = 0")
    g.tap("#screen-setup [data-go-home]")
    g.start_quick(2)
    assert g.page.evaluate("said") == []
    g.page.reload()
    g.page.wait_for_selector("body.loaded")
    g.tap("#home-setup")
    assert g.page.get_attribute("#switch-voice", "aria-pressed") == "false"
    g.tap("#switch-voice")
    g.tap("#screen-setup [data-sound]")
    g.page.evaluate("said.length = 0")
    g.tap("#screen-setup [data-go-home]")
    g.start_quick(2)
    assert g.page.evaluate("said") == [], "Mute silences the voice too"
    assert g.page.evaluate("document.body.classList.contains('calm')")
    g.close("secret")
    print("OK secret peek hides itself, the voice keeps the secret, and sound, voice and animation switch off")


OVERFLOW = """() => {
  const top = document.querySelector('.modal.open .card') || document.querySelector('.screen.active');
  const bad = [], W = innerWidth, H = innerHeight, small = [];
  for (const el of top.querySelectorAll('button, h2, h1, input, .star-count')) {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    if (!r.width || s.visibility === 'hidden' || el.closest('#crayons, #gallery, #picture-grid, .setup-body, .card')) continue;
    const name = el.id || el.className || el.tagName;
    if (r.left < -3 || r.top < -3 || r.right > W + 3 || r.bottom > H + 3) bad.push([name, r.left | 0, r.top | 0, r.right | 0, r.bottom | 0]);
    if (el.tagName === 'BUTTON' && (r.width < 40 || r.height < 34)) small.push([name, r.width | 0, r.height | 0]);
  }
  for (const box of top.querySelectorAll('.btn, .score, .choices button')) if (box.scrollWidth > box.clientWidth + 3 && box.clientWidth) bad.push(['spills', box.id || box.className, box.textContent.trim().slice(0, 20)]);
  const app = document.getElementById('app');
  if (app.scrollLeft || app.scrollTop) bad.push(['app scrolled']);
  return { bad, small };
}"""


def check_layouts(browser):
    sizes = [(1205, 753), (1280, 800), (1920, 1200), (1366, 768), (1024, 768), (960, 540), (740, 360), (753, 1205), (600, 753), (420, 780)]
    names = {CONFIG: json.dumps({"playerCount": 6, "quickCount": 6, "mode": "solo", "timerSeconds": 60, "rounds": 10, "pack": "all", "players": [
        {"id": i, "name": n, "avatarId": a, "colorId": c, "team": i % 3} for i, (n, a, c) in enumerate([
            ("Wilhelmina-Jo", "unicorn", "berry"), ("Christopher W", "lion", "sunny"), ("Maximilian MM", "penguin", "sky"), ("Al", "frog", "mint"), ("Åsa-Märta Öst", "panda", "teal"), ("Bartholomew W", "owl", "grape")])]})}
    for w, h in sizes:
        g = Game(browser, size={"width": w, "height": h}, saved=names)

        def look(name, shots=(1205, 753)):
            g.page.wait_for_timeout(60)
            r = g.page.evaluate(OVERFLOW)
            if (w, h) in (shots, (740, 360), (753, 1205)):
                g.page.screenshot(path=str(OUT / f"{w}x{h}_{name}.png"))
            assert not r["bad"], (w, h, name, r["bad"])
            assert w < 740 or not r["small"], (w, h, name, "too small to tap", r["small"])
        look("home")
        g.tap("#home-help")
        look("help")
        g.tap("#modal-help [data-close]")
        g.tap("#home-play")
        look("players")
        g.tap("#btn-quick")
        look("pass")
        g.tap("#btn-skip")
        look("ask")
        g.tap("#ask-no")
        g.tap("#btn-pass-ready")
        look("pick")
        g.tap(".word-card")
        g.on("draw")
        look("draw")
        area = g.page.evaluate("(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return r.width * r.height / innerWidth / innerHeight; })()")
        assert area > (0.6 if w > h else 0.45), (w, h, area)
        g.line(30, 40, 200, 120)
        g.tap("#tool-more")
        look("more")
        g.tap("#tool-dismiss")
        g.tap("#btn-got-it")
        look("guess")
        g.tap(".guess-card:last-child")
        g.on("cheer")
        look("cheer")
        for _ in range(5):
            g.tap("#btn-next")
            g.to_board()
            g.tap("#btn-got-it")
            g.tap("#btn-everyone")
            g.on("cheer")
        g.tap("#btn-next")
        look("podium")
        g.tap("#btn-gallery")
        look("gallery")
        g.tap(".hang")
        look("picture")
        g.back()
        g.tap("#screen-gallery [data-finish]")
        g.tap("#ask-yes")
        g.tap("#home-setup")
        look("setup")
        g.tap("#btn-pictures")
        look("pictures")
        g.tap("#btn-pictures-back")
        g.tap("#setup-mode [data-value='teams3']")
        look("setup_teams")
        g.page.locator(".player-card input").last.focus()
        g.page.wait_for_timeout(350)
        box = g.page.locator(".player-card input").last.bounding_box()
        assert w < h or box["y"] + box["height"] < h * 0.52, ("Name box hides behind the keyboard", w, h, box)
        g.page.locator(".player-card input").last.blur()
        g.tap("#btn-start-game")
        look("pass_teams")
        g.to_board()
        look("draw_timed")
        g.tap("#btn-got-it")
        look("guess_teams")
        g.tap(".guess-card")
        g.on("cheer")
        look("cheer_teams")
        g.close(f"{w}x{h}")
    print(f"OK {len(sizes)} screen sizes with long names, no clipped or tiny buttons")


def check_animation(browser):
    """With animation on, stars fly to both players and the count goes up when they land."""
    g = Game(browser, motion=True)
    g.start_quick(4)
    g.to_board()
    g.tap("#btn-got-it")
    g.tap(".guess-card:nth-child(2)")
    assert g.shown(".guess-card.picked")
    g.on("cheer")
    assert g.scores() == [0, 0, 0, 0]
    g.page.wait_for_selector(".fly-star")
    g.page.wait_for_timeout(3200)
    assert g.scores() == [1, 0, 1, 0] and g.page.locator("#scoreboard .plus").count() == 2
    assert g.page.locator("#screen-cheer .cheer-side .plus").count() == 2
    # Leaving while stars are in the air is safe, and the score is still right.
    g.tap("#btn-next")
    g.to_board()
    g.tap("#btn-got-it")
    g.tap(".guess-card:nth-child(1)")
    g.on("cheer")
    g.tap("#btn-next")
    g.on("pass")
    g.to_board()
    g.tap("#btn-got-it")
    g.tap("#btn-nobody")
    g.on("cheer")
    assert g.scores() == [2, 1, 1, 0], g.scores()
    g.tap("#btn-next")
    g.to_board()
    g.tap("#btn-got-it")
    g.tap("#btn-everyone")
    g.on("cheer")
    g.tap("#btn-next")
    g.page.wait_for_selector("#podium .place-1.up", timeout=6000)
    g.page.wait_for_timeout(1500)
    assert g.page.locator("#podium .step.up").count() == g.page.locator("#podium .step").count()
    g.close("animation")
    print("OK flying stars, counting up, leaving early and the rising podium")


def check_random_play(browser, seconds=40):
    """A small child: hundreds of quick random taps, drags and Back presses."""
    g = Game(browser, motion=True)
    rng = random.Random(2026)
    screens = set()
    deadline = g.page.evaluate("performance.now()") + seconds * 1000
    count = 0
    while g.page.evaluate("performance.now()") < deadline:
        count += 1
        roll = rng.random()
        if roll < 0.62:
            buttons = g.page.evaluate("""() => [...(document.querySelector('.modal.open') || document.querySelector('.screen.active')).querySelectorAll('button')]
                .map((b) => b.getBoundingClientRect()).filter((r) => r.width && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth + 30).map((r) => [r.x + r.width / 3, r.y + r.height / 2])""")
            if buttons:
                g.page.touchscreen.tap(*[min(max(1, v), m) for v, m in zip(rng.choice(buttons), (1203, 751))])
        elif roll < 0.8:
            g.page.touchscreen.tap(rng.uniform(2, 1200), rng.uniform(2, 750))
        elif roll < 0.96:
            g.line(rng.uniform(0, 900), rng.uniform(0, 600), rng.uniform(0, 900), rng.uniform(0, 600), kind=rng.choice(["touch", "pen"]))
        else:
            g.back()
        screens.add(g.page.get_attribute("#app", "data-screen"))
        assert g.page.locator(".screen.active").count() == 1
    assert len(screens) >= 8, screens
    g.close("random play")
    print(f"OK {count} random actions across {len(screens)} screens without an error")


def main():
    checks = [check_library, check_quick_games, check_mistakes, check_rounds, check_double_taps, check_stars_off, check_teams, check_timer,
              check_clues, check_pictures, check_upgrade, check_board, check_secret, check_animation, check_layouts, check_random_play]
    only = os.environ.get("ONLY", "").split(",")
    executable = os.environ.get("CHROMIUM_PATH")
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=executable) if executable else p.chromium.launch()
        for check in checks:
            if only == [""] or check.__name__[6:] in only:
                check(browser)
        browser.close()
    print("ALL GAME CHECKS PASSED")


if __name__ == "__main__":
    main()
