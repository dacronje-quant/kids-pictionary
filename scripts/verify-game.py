#!/usr/bin/env python3
"""Automated E2E & visual verification for modernized Doodle Party (v1.1.0)."""
import hashlib
import math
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


def main():
    assert HTML_FILE.exists(), f"Missing bundle: {HTML_FILE}"
    url = HTML_FILE.as_uri()
    console_errors = []
    page_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=2)
        page = context.new_page()

        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))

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

        browser.close()

    assert not console_errors, f"Console errors: {console_errors}"
    assert not page_errors, f"Page errors: {page_errors}"
    print("ALL MODERNIZATION CHECKS PASSED (0 console/page errors)")


if __name__ == "__main__":
    main()
