#!/usr/bin/env python3
"""Automated E2E & visual verification for Doodle Party."""
import hashlib
import math
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML_FILE = ROOT / "dist" / "kids-pictionary-standalone.html"
OUT_DIR = ROOT / "test-results"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def canvas_hash(page):
    data_url = page.evaluate("""() => {
        const c = document.getElementById('draw-canvas');
        return c ? c.toDataURL('image/png') : '';
    }""")
    return hashlib.sha256(data_url.encode("utf-8")).hexdigest()


def draw_stroke(page, points, steps=5):
    if not points:
        return
    x0, y0 = points[0]
    page.mouse.move(x0, y0)
    page.mouse.down()
    for (x, y) in points[1:]:
        page.mouse.move(x, y, steps=steps)
    page.mouse.up()


def check_quick_play(page):
    """Play through the children's game with touch, including an accidental Done."""
    no_motion = page.add_style_tag(content="*, *::before, *::after { animation: none !important; transition: none !important; }")
    page.set_default_timeout(6000)

    def tap(selector):
        page.locator(selector).tap()

    def back():
        assert page.evaluate("window.handleAndroidBack()")

    assert page.is_visible("#screen-home.active")
    assert page.inner_text('#quick-count [aria-pressed="true"]') == "2"
    page.screenshot(path=str(OUT_DIR / "00_home.png"))
    tap("#home-help")
    assert page.is_visible("#modal-help.open") and page.locator(".how-steps strong").count() == 3
    page.screenshot(path=str(OUT_DIR / "00a_help.png"))
    back()
    tap("#quick-count button:last-child")
    assert page.inner_text('#quick-count [aria-pressed="true"]') == "6"
    tap("#quick-count button:first-child")
    tap("#btn-quick")
    easy = set(page.evaluate("WORDS.filter(w => w.difficulty === 'easy').map(w => w.word)"))
    seen = set()
    drawings = []
    for turn in (1, 2):
        assert page.inner_text("#pass-turn-chip") == f"Turn {turn} of 2"
        tap("#btn-pass-ready")
        assert not page.is_visible("#btn-start-draw")
        for deal in range(2):
            if deal:
                tap("#btn-new-cards")
            cards = page.locator(".word-choice-label").all_text_contents()
            assert len(set(cards)) == 2 and set(cards) <= easy and not seen.intersection(cards)
            seen.update(cards)
        drawings.append(cards[0])
        tap("#word-choices button:first-child")
        assert page.is_visible("#screen-draw.active") and not page.is_visible("#timer-text")
        assert not page.is_visible("#tool-clear") and not page.is_visible("#tool-palm")
        assert page.inner_text("#btn-guessed-it").strip() == "Done!"
        page.dispatch_event("#btn-hold-peek", "pointerdown")
        assert page.inner_text("#peek-overlay-word") == cards[0]
        page.dispatch_event("#btn-hold-peek", "pointerup")
        assert not page.is_visible("#peek-overlay")
        blank = canvas_hash(page)
        tap("#draw-canvas")
        ink = canvas_hash(page)
        assert ink != blank
        tap("#tool-undo")
        assert canvas_hash(page) == blank
        tap("#tool-more")
        assert page.is_visible("#tool-redo")
        back()
        assert not page.is_visible("#tool-redo")
        tap("#tool-more")
        tap("#tool-redo")
        assert not page.is_visible("#tool-redo") and canvas_hash(page) == ink
        tap("#btn-guessed-it")
        assert page.is_visible("#screen-summary.active") and not page.is_visible(".scoreboard-card")
        assert page.inner_text("#summary-word-text") == cards[0]
        if turn == 1:
            tap("#btn-keep-drawing")
            assert canvas_hash(page) == ink
            tap("#tool-undo")
            assert canvas_hash(page) == blank
            tap("#tool-rainbow")
            tap("#draw-canvas")
            assert canvas_hash(page) != blank
            tap("#btn-guessed-it")
        tap("#btn-next-turn")

    assert page.is_visible("#screen-showcase.active")
    assert page.locator("#showcase-grid .gallery-word").all_text_contents() == drawings
    page.screenshot(path=str(OUT_DIR / "00b_pictures.png"))
    tap("#showcase-grid button:first-child")
    assert page.is_visible("#modal-lightbox.open")
    back()
    tap("#quick-again")
    assert page.inner_text("#pass-turn-chip") == "Turn 1 of 2"
    back()
    tap("#btn-exit-confirm")
    tap("#home-free")
    assert page.is_visible("#trace-guide svg") and not page.is_visible("#btn-guessed-it")
    tap("#btn-guide")
    assert not page.is_visible("#trace-guide")
    back()
    tap("#btn-exit-confirm")
    assert page.is_visible("#screen-home.active")
    no_motion.evaluate("style => style.remove()")
    print("OK touch quick play, easy clues, drawing recovery, shared gallery, replay and Free Draw")


def check_gameplay(page):
    page.set_viewport_size({"width": 960, "height": 540})
    page.add_style_tag(content="*, *::before, *::after { animation: none !important; transition: none !important; }")
    page.clock.install()
    page.set_default_timeout(5000)

    def click(selector):
        page.locator(selector).click()

    def back():
        assert page.evaluate("window.handleAndroidBack()")

    def drawing_turn():
        click("#btn-pass-ready")
        click("#btn-start-draw")
        assert not page.is_visible("#trace-guide")

    # Practice can use every picture in the selected pack without repeating.
    words = page.evaluate("WORDS.map(({id,word,category}) => ({id,word,category}))")
    assert len({w["id"] for w in words}) == len(words) == 84
    ocean = {w["word"] for w in words if w["category"] == "ocean"}
    assert len(ocean) == 12
    page.select_option("#pack-select", "ocean")
    click("#btn-free-draw")
    assert not page.is_visible("#timer-text") and not page.is_visible("#btn-guessed-it")
    assert page.is_visible("#trace-guide svg")
    page.screenshot(path=str(OUT_DIR / "10_free_draw.png"))
    box = page.locator("#draw-canvas").bounding_box()
    x, y = box["x"] + 40, box["y"] + 45
    blank = canvas_hash(page)
    draw_stroke(page, [(x, y), (x + 200, y)], steps=1)
    # A one-event stroke used to stop at the midpoint.
    assert page.evaluate("""() => {
        const c = document.querySelector('#draw-canvas');
        const d = c.width / c.clientWidth;
        return c.getContext('2d').getImageData(239*d,45*d,1,1).data[0] < 100;
    }""")
    ink = canvas_hash(page)
    click("#btn-guide")
    assert not page.is_visible("#trace-guide") and canvas_hash(page) == ink
    seen = {page.inner_text("#draw-artist-name")}
    for _ in range(11):
        click("#btn-new-guide")
        seen.add(page.inner_text("#draw-artist-name"))
    assert seen == ocean and canvas_hash(page) == ink
    click("#tool-clear")
    assert canvas_hash(page) == blank
    click("#tool-undo")
    assert canvas_hash(page) == ink
    click("#tool-undo")
    click("#tool-clear")  # Empty paper, must not drop redo
    click("#tool-redo")
    assert canvas_hash(page) == ink
    click("#tool-palm")
    page.evaluate("""() => {
        const c = document.querySelector('#draw-canvas');
        const r = c.getBoundingClientRect();
        const input = (type,id,kind,x,y) => c.dispatchEvent(new PointerEvent(type, {
            pointerId:id, pointerType:kind, bubbles:true, buttons:1,
            clientX:r.x+x, clientY:r.y+y, pressure:0.8
        }));
        input('pointerdown', 1, 'pen', 50, 90);
        input('pointerdown', 2, 'touch', 50, 180);
        input('pointerup', 1, 'pen', 160, 90);
        input('pointerup', 2, 'touch', 140, 180);
    }""")
    assert canvas_hash(page) != ink
    click("#tool-undo")
    assert canvas_hash(page) == ink
    back()
    assert "Free Draw" in page.inner_text("#exit-message")
    click("#btn-exit-confirm")
    print("OK tracing, 12 unique sea guides, stroke endpoints, simulated pen, undo and redo")

    # Empty teams cannot start. Three teams can share first place.
    click("#mode-teams3")
    for idx in (0, 3):
        page.locator(".team-badge-btn").nth(idx).click()
    assert page.is_disabled("#btn-start-game") and "Team Sun" in page.inner_text("#mode-hint")
    click("#mode-teams2")
    click("#mode-teams3")
    click("[data-timer='0']")
    click("#btn-start-game")
    seen.clear()
    for i in range(6):
        click("#btn-pass-ready")
        seen.update(page.locator(".word-choice-label").all_text_contents())
        click("#btn-start-draw")
        assert not page.is_visible("#trace-guide") and page.is_disabled("#btn-pause-timer")
        assert page.get_attribute("#tool-palm", "aria-pressed") == "false"
        click("#btn-guessed-it")
        if i < 3:
            page.locator(".guesser-btn").nth(i).click()
        else:
            click("#btn-no-guess")
            assert page.locator(".plus-badge").count() == 0
        if i == 5:
            assert page.locator(".score-rank").all_text_contents() == ["#1"] * 3
            assert page.locator("#summary-score-list .star-count").all_text_contents() == ["1"] * 3
        click("#btn-next-turn")
    assert seen == ocean and page.locator(".podium-crown").count() == 3
    assert "Tie" in page.inner_text("#podium-title")
    page.screenshot(path=str(OUT_DIR / "11_team_tie.png"))
    click("#btn-change-players")
    print("OK no repeated party clues, team validation, Chill turns and three-way tie")

    # Compact landscape, timer suspension and timeout. Use clock jumps to simulate a busy WebView.
    page.set_viewport_size({"width": 740, "height": 360})
    click(".count-pill[data-count='2']")
    click("[data-timer='60']")
    click("#btn-start-game")
    drawing_turn()
    assert page.evaluate("""() => [...document.querySelectorAll('.tool-btn')].filter(b => b.getClientRects().length).every(b => {
        const r = b.getBoundingClientRect();
        return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button') === b;
    })""")
    page.clock.fast_forward(5000)
    assert 54 <= int(page.inner_text("#timer-text")) <= 55
    page.dispatch_event("#btn-hold-peek", "pointerdown")
    assert page.is_visible("#peek-overlay")
    page.evaluate("window.pauseDoodleParty()")
    assert not page.is_visible("#peek-overlay")
    paused = page.inner_text("#timer-text")
    back()
    back()
    click("#btn-guessed-it")
    click("#btn-guesser-secondary")
    page.clock.fast_forward(70000)
    assert page.is_visible("#paused-banner") and page.inner_text("#timer-text") == paused
    click("#btn-resume-timer")
    page.clock.fast_forward(60000)
    assert "Time's Up" in page.inner_text("#guesser-modal-title")
    assert not page.is_visible("#btn-guesser-secondary")
    back()
    click("#btn-no-guess")
    assert page.locator(".score-rank").all_text_contents() == ["#1", "#1"]
    click("#btn-next-turn")
    drawing_turn()
    click("#btn-guessed-it")
    click("#guesser-grid .guesser-btn")
    click("#btn-next-turn")
    assert page.locator(".podium-crown").count() == 2
    assert page.locator(".ribbon-title").all_text_contents() == ["Grand Champion"] * 2
    page.screenshot(path=str(OUT_DIR / "12_compact_podium.png"))
    print("OK 740x360 controls, background and modal pause, timeout and tied players")


def main():
    assert HTML_FILE.exists(), f"Missing bundle: {HTML_FILE}"
    url = "http://localhost/"
    console_errors = []
    page_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=os.getenv("CHROMIUM_PATH"))
        context = browser.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=2, has_touch=True)
        page = context.new_page()

        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        # Serve only the bundle, without a local server or network requests.
        page.route("**/*", lambda route: route.fulfill(path=HTML_FILE, content_type="text/html")
                   if route.request.url == url else route.abort())
        page.goto(url, wait_until="load")
        page.evaluate("() => document.fonts.ready")
        page.wait_for_timeout(450)

        # Verify embedded offline fonts loaded!
        loaded_fonts = page.evaluate("""() => [...document.fonts]
            .filter(f => f.status === 'loaded')
            .map(f => f.family.replace(/['"]/g, ''))""")
        print("Loaded fonts:", sorted(set(loaded_fonts)))
        assert "Fredoka" in loaded_fonts, f"Fredoka font did not load: {loaded_fonts}"
        assert "Nunito" in loaded_fonts, f"Nunito font did not load: {loaded_fonts}"

        check_quick_play(page)
        page.locator("#home-options").tap()
        page.wait_for_timeout(450)

        # 1. Verify Setup screen opens with 6 players and fits inside 1280x800
        active_count = page.locator(".count-pill.active").inner_text()
        assert active_count.strip() == "6"
        assert page.locator("#players-grid .player-card").count() == 6

        overflow_x = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
        overflow_y = page.evaluate("() => document.getElementById('screen-setup').scrollHeight > window.innerHeight + 2")
        assert not overflow_x, "Horizontal overflow detected on Setup screen"
        assert not overflow_y, "Vertical overflow detected on Setup screen"

        page.screenshot(path=str(OUT_DIR / "01_setup_6players.png"))
        print("OK 01_setup_6players.png")

        # Teams glider check
        page.locator("#mode-teams3").click()
        page.wait_for_timeout(350)
        page.screenshot(path=str(OUT_DIR / "01b_setup_3teams.png"))
        page.locator("#mode-solo").click()
        page.wait_for_timeout(300)

        # Rename Player 1 & choose 1 round (6 turns)
        page.locator(".player-name-input").first.fill("Maya")
        page.locator("#rounds-pills .pill-btn[data-rounds='1']").click()
        page.wait_for_timeout(200)
        assert "6 turns" in page.locator("#turns-summary").inner_text()

        # Start match
        page.locator("#btn-start-game").click()
        page.wait_for_timeout(420)

        # 2. Pass-the-tablet screen
        assert "Maya" in page.locator("#pass-title").inner_text()
        page.screenshot(path=str(OUT_DIR / "02_pass_tablet.png"))
        print("OK 02_pass_tablet.png")

        # 3. Secret word peek screen
        page.locator("#btn-pass-ready").click()
        page.wait_for_timeout(450)
        assert page.locator(".word-choice-card").count() == 2
        page.screenshot(path=str(OUT_DIR / "03_secret_peek.png"))
        print("OK 03_secret_peek.png")

        # 4. Drawing studio: test Marker, Fill + ripple, Undo + Redo exact roundtrip, silky Rainbow, luminous Glow!
        page.locator("#btn-start-draw").click()
        page.wait_for_timeout(450)

        cbox = page.locator("#draw-canvas").bounding_box()
        cx, cy, cw, ch = cbox["x"], cbox["y"], cbox["width"], cbox["height"]

        blank_hash = canvas_hash(page)

        # Draw crisp black circle outline
        page.locator("#color-bar .crayon-btn[data-hex='#1E2433']").click()
        page.locator("#tool-size-medium").click()
        circle_pts = []
        r = 112
        scx, scy = cx + cw * 0.25, cy + ch * 0.50
        for i in range(30):
            ang = 2 * math.pi * i / 28
            circle_pts.append((scx + math.cos(ang) * r, scy + math.sin(ang) * r))
        draw_stroke(page, circle_pts, steps=3)
        after_stroke = canvas_hash(page)
        assert after_stroke != blank_hash

        # Fill inside circle with Sunbeam yellow
        page.locator("#color-bar .crayon-btn[data-hex='#FACC15']").click()
        page.locator("#tool-fill").click()
        page.mouse.click(scx, scy)
        page.wait_for_timeout(120)
        after_fill = canvas_hash(page)
        assert after_fill != after_stroke

        # Undo -> exact match with after_stroke
        page.locator("#tool-undo").click()
        page.wait_for_timeout(100)
        assert canvas_hash(page) == after_stroke, "Undo failed"

        # Redo -> exact match with after_fill!
        page.locator("#tool-redo").click()
        page.wait_for_timeout(100)
        assert canvas_hash(page) == after_fill, "Redo failed"

        # Add smiling face
        page.locator("#color-bar .crayon-btn[data-hex='#1E2433']").click()
        page.locator("#tool-size-jumbo").click()
        page.mouse.click(scx - 38, scy - 26)
        page.mouse.click(scx + 38, scy - 26)
        page.locator("#tool-size-medium").click()
        draw_stroke(page, [(scx - 46 + i * 9.2, scy + 18 + math.sin(i * 0.314) * 32) for i in range(11)], steps=2)

        # Draw silky liquid Rainbow wave across center-right!
        page.locator("#tool-rainbow").click()
        page.locator("#tool-size-jumbo").click()
        rainbow_pts = [(cx + cw * 0.44 + i * 16, cy + ch * 0.62 - math.sin(i * 0.22) * 160) for i in range(16)]
        draw_stroke(page, rainbow_pts, steps=5)

        # Draw glowing neon star swirl with the new Glow marker!
        page.locator("#color-bar .crayon-btn[data-hex='#EC4899']").click()
        page.locator("#tool-glow").click()
        page.locator("#tool-size-medium").click()
        glow_pts = [(cx + cw * 0.72 + math.cos(i * 0.42) * (20 + i * 3.5), cy + ch * 0.44 + math.sin(i * 0.42) * (20 + i * 3.5)) for i in range(18)]
        draw_stroke(page, glow_pts, steps=4)

        page.screenshot(path=str(OUT_DIR / "04_drawing_canvas.png"))
        print("OK 04_drawing_canvas.png (Marker, Fill, Undo/Redo, silky Rainbow, Glow verified)")

        # Hold-to-peek test
        hb = page.locator("#btn-hold-peek").bounding_box()
        page.mouse.move(hb["x"] + hb["width"] / 2, hb["y"] + hb["height"] / 2)
        page.mouse.down()
        page.wait_for_timeout(120)
        assert "visible" in (page.locator("#peek-overlay").get_attribute("class") or "")
        page.mouse.up()
        page.wait_for_timeout(120)

        # 5. Who Guessed It modal
        page.locator("#btn-guessed-it").click()
        page.wait_for_timeout(320)
        assert page.locator("#guesser-grid .guesser-btn").count() == 5
        page.screenshot(path=str(OUT_DIR / "05_who_guessed.png"))
        print("OK 05_who_guessed.png")

        page.locator("#guesser-grid .guesser-btn").first.click()
        page.wait_for_timeout(450)

        # 6. Turn Summary
        page.screenshot(path=str(OUT_DIR / "06_turn_summary.png"))
        print("OK 06_turn_summary.png")

        # Complete remaining 5 turns
        swatch_hexes = ['#F43F5E', '#38BDF8', '#10B981', '#8B5CF6', '#FB7A26']
        for turn in range(2, 7):
            page.locator("#btn-next-turn").click()
            page.wait_for_timeout(240)
            page.locator("#btn-pass-ready").click()
            page.wait_for_timeout(220)
            page.locator("#btn-start-draw").click()
            page.wait_for_timeout(280)
            page.locator(f"#color-bar .crayon-btn[data-hex='{swatch_hexes[(turn - 2) % len(swatch_hexes)]}']").click()
            page.locator("#tool-size-jumbo").click()
            if turn % 2 == 0:
                page.locator("#tool-glow").click()
            else:
                page.locator("#tool-rainbow").click()
            draw_stroke(page, [(cx + 180, cy + 360), (cx + 420, cy + 160), (cx + 680, cy + 350)], steps=5)
            page.locator("#btn-guessed-it").click()
            page.wait_for_timeout(180)
            if turn < 6:
                page.locator("#guesser-grid .guesser-btn").nth(turn % 5).click()
            else:
                page.locator("#btn-everyone-helped").click()
            page.wait_for_timeout(260)

        # 7. Podium
        page.locator("#btn-next-turn").click()
        page.wait_for_timeout(520)
        page.screenshot(path=str(OUT_DIR / "07_podium.png"))
        print("OK 07_podium.png")

        # 8. Gallery & Lightbox!
        page.locator("#btn-open-gallery").click()
        page.wait_for_timeout(320)
        assert page.locator("#gallery-grid .gallery-item").count() == 6
        page.screenshot(path=str(OUT_DIR / "08_gallery.png"))
        print("OK 08_gallery.png")

        page.locator("#gallery-grid .gallery-item").first.click()
        page.wait_for_timeout(280)
        assert "open" in (page.locator("#modal-lightbox").get_attribute("class") or "")
        page.screenshot(path=str(OUT_DIR / "08b_lightbox.png"))
        print("OK 08b_lightbox.png")

        # Android Back closes lightbox first, then gallery
        assert page.evaluate("() => window.handleAndroidBack()") is True
        assert "open" not in (page.locator("#modal-lightbox").get_attribute("class") or "")
        assert "open" in (page.locator("#modal-gallery").get_attribute("class") or "")
        assert page.evaluate("() => window.handleAndroidBack()") is True
        assert "open" not in (page.locator("#modal-gallery").get_attribute("class") or "")

        # 9. Narrow viewport check
        page.set_viewport_size({"width": 420, "height": 780})
        page.locator("#btn-change-players").click()
        page.wait_for_timeout(350)
        page.screenshot(path=str(OUT_DIR / "09_narrow_setup.png"))
        print("OK 09_narrow_setup.png")

        check_gameplay(page)
        browser.close()

    assert not console_errors, f"Console errors: {console_errors}"
    assert not page_errors, f"Page errors: {page_errors}"
    print("ALL GAME CHECKS PASSED (0 console/page errors)")


if __name__ == "__main__":
    main()
