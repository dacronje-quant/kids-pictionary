#!/usr/bin/env python3
"""Render the launcher icon and splash picture from the game's own cat.

The PNGs are committed, so normal builds do not need this. Run it after changing the artwork.
Needs Playwright for Python with Chromium.
"""
import math
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"
DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}


def ray(angle):
    x1, y1, x2, y2 = (54 + 90 * v for v in (math.cos(angle), math.sin(angle), math.cos(angle + .3), math.sin(angle + .3)))
    return f"M54 54L{x1:.2f} {y1:.2f}L{x2:.2f} {y2:.2f}Z"


RAY_PATHS = [ray(i * 0.6283 + 0.1) for i in range(10)]
RAYS = "".join(f'<path d="{d}" fill="#FFFFFF" fill-opacity=".24"/>' for d in RAY_PATHS)
BACKGROUND = f'<rect width="108" height="108" fill="#45BDF7"/>{RAYS}<path d="M0 84Q26 70 54 80T108 74V108H0Z" fill="#8BDB5E"/>'

VECTOR = """<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#45BDF7" android:pathData="M0 0H108V108H0Z"/>
{rays}
    <path android:fillColor="#8BDB5E" android:pathData="M0 84Q26 70 54 80T108 74V108H0Z"/>
</vector>
"""

SCRIPT = """() => {
  const cat = drawAnimal('cat', { mood: 'excited' }).replace('<svg', '<svg x="20.5" y="21" width="67" height="63"');
  const crayon = `<g transform="translate(78 70) rotate(38) scale(.98)" stroke="#4A2C4D" stroke-width="2.6" stroke-linejoin="round">
    <path d="M-5 -13L0 -23L5 -13Z" fill="#FF8C9A"/><path d="M-6 -13H6V17H-6Z" fill="#FF4E61"/><path d="M-6 -8H6M-6 11H6" stroke-width="2"/></g>`;
  const star = `<path transform="translate(23 23) scale(.32)" d="M22 7Q26 -2 30 7L35 16 46 18Q53 19 48 25L40 33 41 43Q42 51 35 47L26 42 17 47Q10 51 11 43L12 33 4 25Q-1 19 6 18L17 16Z" fill="#FFDA43" stroke="#4A2C4D" stroke-width="7" stroke-linejoin="round"/>`;
  // Shrunk so round icon masks never cut the star or the crayon.
  return `<g transform="translate(54 54) scale(.83) translate(-54.5 -52)">${cat}${star}${crayon}</g>`;
}"""
MONO = """<defs><mask id="m"><rect width="108" height="108" fill="#fff"/><g fill="#000"><ellipse cx="45.500" cy="54" rx="4" ry="5.400"/><ellipse cx="62.500" cy="54" rx="4" ry="5.400"/><path d="M46 63Q54 67 62 63Q62 74 54 74Q46 74 46 63Z"/></g></mask></defs>
<g mask="url(#m)" stroke="#000" stroke-width="3" stroke-linejoin="round"><path d="M34 52L32 27L52 38H56L76 27L74 52Z"/><ellipse cx="54" cy="57" rx="24" ry="20.500"/></g>"""


def main():
    executable = os.environ.get("CHROMIUM_PATH")
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=executable) if executable else p.chromium.launch()
        page = browser.new_page()
        page.set_content("<body></body>")
        page.add_script_tag(path=str(ROOT / "web" / "js" / "avatars.js"))
        front = page.evaluate(SCRIPT)

        def render(body, box, size, path):
            path.parent.mkdir(parents=True, exist_ok=True)
            page.set_viewport_size({"width": size, "height": size})
            page.evaluate(
                "([b, v, s]) => { document.body.style.cssText = 'margin:0;background:transparent';"
                "document.body.innerHTML = `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}' style='display:block' viewBox='${v}'>${b}</svg>`; }",
                [body, box, size],
            )
            page.screenshot(path=str(path), omit_background=True)

        for name, scale in DENSITIES.items():
            folder = RES / f"mipmap-{name}"
            layer = round(108 * scale)
            render(front, "0 0 108 108", layer, folder / "ic_launcher_foreground.png")
            render(MONO, "0 0 108 108", layer, folder / "ic_launcher_monochrome.png")
            legacy = round(48 * scale)
            # Older launchers show the middle 72 of the 108 unit artwork.
            for file, clip in (("ic_launcher", '<rect x="19" y="19" width="70" height="70" rx="17"/>'),
                               ("ic_launcher_round", '<circle cx="54" cy="54" r="35"/>')):
                render(f'<clipPath id="c">{clip}</clipPath><g clip-path="url(#c)">{BACKGROUND}{front}</g>',
                       "18 18 72 72", legacy, folder / f"{file}.png")
        browser.close()

    rays = "\n".join(f'    <path android:fillColor="#FFFFFF" android:fillAlpha="0.24" android:pathData="{d}"/>'
                     for d in RAY_PATHS)
    (RES / "drawable" / "ic_launcher_background.xml").write_text(VECTOR.format(rays=rays))
    adaptive = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />
</adaptive-icon>
"""
    for file in ("ic_launcher", "ic_launcher_round"):
        (RES / "mipmap-anydpi-v26" / f"{file}.xml").write_text(adaptive)
    print("Icons written to", RES.relative_to(ROOT))


if __name__ == "__main__":
    main()
