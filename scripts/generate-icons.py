#!/usr/bin/env python3
"""Generate modern glossy squircle Doodle Party Android launcher icons and adaptive drawables."""
import math
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES_DIR = ROOT / "android" / "app" / "src" / "main" / "res"

DENSITIES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}


def draw_star(draw, cx, cy, r_outer, r_inner, fill, outline=None, width=0):
    pts = []
    for i in range(10):
        angle = -math.pi / 2 + i * math.pi / 5
        r = r_outer if i % 2 == 0 else r_inner
        pts.append((cx + math.cos(angle) * r, cy + math.sin(angle) * r))
    draw.polygon(pts, fill=fill)
    if outline and width > 0:
        draw.line(pts + [pts[0]], fill=outline, width=width, joint="curve")


def render_icon(size: int, round_mask: bool = False) -> Image.Image:
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))

    # Rich modern aurora gradient (violet -> coral -> sunny peach)
    bg = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    px = bg.load()
    for y in range(s):
        ty = y / max(1, s - 1)
        for x in range(s):
            tx = x / max(1, s - 1)
            r = int(124 + (251 - 124) * tx * 0.72 + (244 - 124) * ty * 0.28)
            g = int(58 + (182 - 58) * (1 - ty) * tx + (63 - 58) * ty)
            b = int(237 * (1 - tx * 0.68) + 94 * tx * 0.68)
            px[x, y] = (max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b)), 255)

    mask = Image.new("L", (s, s), 0)
    md = ImageDraw.Draw(mask)
    pad = int(s * 0.04)
    if round_mask:
        md.ellipse((pad, pad, s - pad, s - pad), fill=255)
    else:
        md.rounded_rectangle((pad, pad, s - pad, s - pad), radius=int(s * 0.24), fill=255)
    img.paste(bg, (0, 0), mask)

    draw = ImageDraw.Draw(img, "RGBA")
    # Soft glossy white sketchbook card
    card_pts = [
        (s * 0.19, s * 0.25),
        (s * 0.77, s * 0.18),
        (s * 0.83, s * 0.76),
        (s * 0.25, s * 0.83),
    ]
    shadow_pts = [(x, y + s * 0.035) for x, y in card_pts]
    draw.polygon(shadow_pts, fill=(40, 18, 70, 82))
    draw.polygon(card_pts, fill=(255, 255, 255, 252))
    draw.line(card_pts + [card_pts[0]], fill=(255, 255, 255, 255), width=max(2, int(s * 0.015)))

    # Silky rainbow arc inside the card
    arc_colors = [(244, 63, 94), (251, 122, 38), (250, 204, 21), (16, 185, 129), (56, 189, 248)]
    for idx, col in enumerate(arc_colors):
        inset = s * (0.27 + idx * 0.038)
        bbox = (inset, s * 0.34 + idx * s * 0.038, s * 0.73 - idx * s * 0.032, s * 0.86 - idx * s * 0.01)
        if bbox[2] > bbox[0] and bbox[3] > bbox[1]:
            draw.arc(bbox, start=188, end=352, fill=col + (255,), width=max(2, int(s * 0.032)))

    # Sleek modern diagonal marker
    marker_body = [
        (s * 0.36, s * 0.70),
        (s * 0.69, s * 0.37),
        (s * 0.79, s * 0.47),
        (s * 0.46, s * 0.80),
    ]
    tip_pts = [(s * 0.29, s * 0.87), (s * 0.36, s * 0.70), (s * 0.46, s * 0.80)]
    cap_pts = [(s * 0.69, s * 0.37), (s * 0.76, s * 0.30), (s * 0.86, s * 0.40), (s * 0.79, s * 0.47)]
    draw.polygon([(x + s * 0.015, y + s * 0.025) for x, y in marker_body], fill=(40, 18, 70, 55))
    draw.polygon(tip_pts, fill=(253, 224, 71, 255))
    draw.polygon(marker_body, fill=(35, 31, 54, 255))
    draw.polygon(cap_pts, fill=(244, 63, 94, 255))
    # Glossy white highlight along marker barrel
    draw.line([(s * 0.41, s * 0.69), (s * 0.70, s * 0.40)], fill=(255, 255, 255, 130), width=max(1, int(s * 0.018)))

    # Sparkle stars
    draw_star(draw, s * 0.26, s * 0.26, s * 0.09, s * 0.038, (253, 224, 71, 255))
    draw_star(draw, s * 0.78, s * 0.73, s * 0.072, s * 0.030, (56, 189, 248, 255))

    return img.resize((size, size), Image.Resampling.LANCZOS)


def write_adaptive_xmls():
    drawable_dir = RES_DIR / "drawable"
    anydpi_dir = RES_DIR / "mipmap-anydpi-v26"
    drawable_dir.mkdir(parents=True, exist_ok=True)
    anydpi_dir.mkdir(parents=True, exist_ok=True)

    bg_xml = """<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#7C3AED" android:pathData="M0,0h108v108h-108z" />
    <path android:fillColor="#F43F5E" android:pathData="M0,70 L108,22 L108,108 L0,108 Z" />
    <path android:fillColor="#FDBA74" android:fillAlpha="0.55" android:pathData="M90,18 m-30,0 a30,30 0 1,0 60,0 a30,30 0 1,0 -60,0" />
    <path android:fillColor="#38BDF8" android:fillAlpha="0.35" android:pathData="M18,92 m-26,0 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0" />
</vector>
"""
    fg_xml = """<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#FFFFFF" android:pathData="M29,34 L75,27 L81,74 L35,81 Z" />
    <path android:strokeColor="#F43F5E" android:strokeWidth="3.2" android:strokeLineCap="round" android:fillColor="#00000000"
        android:pathData="M37,64 A18,18 0 0,1 70,56" />
    <path android:strokeColor="#FACC15" android:strokeWidth="3.2" android:strokeLineCap="round" android:fillColor="#00000000"
        android:pathData="M41,65 A14,14 0 0,1 66,58" />
    <path android:strokeColor="#10B981" android:strokeWidth="3.2" android:strokeLineCap="round" android:fillColor="#00000000"
        android:pathData="M45,66 A10,10 0 0,1 62,60" />
    <path android:fillColor="#FDE047" android:pathData="M35,80 L41,66 L50,75 Z" />
    <path android:fillColor="#231F36" android:pathData="M41,66 L68,39 L77,48 L50,75 Z" />
    <path android:fillColor="#F43F5E" android:pathData="M68,39 L74,33 L83,42 L77,48 Z" />
    <path android:fillColor="#FDE047" android:pathData="M33,25 L35.2,30.2 L40.6,30.7 L36.4,34.4 L37.7,39.8 L33,36.8 L28.3,39.8 L29.6,34.4 L25.4,30.7 L30.8,30.2 Z" />
</vector>
"""
    adaptive_xml = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
"""
    (drawable_dir / "ic_launcher_background.xml").write_text(bg_xml, encoding="utf-8")
    (drawable_dir / "ic_launcher_foreground.xml").write_text(fg_xml, encoding="utf-8")
    (anydpi_dir / "ic_launcher.xml").write_text(adaptive_xml, encoding="utf-8")
    (anydpi_dir / "ic_launcher_round.xml").write_text(adaptive_xml, encoding="utf-8")


def main():
    for folder, size in DENSITIES.items():
        out_dir = RES_DIR / folder
        out_dir.mkdir(parents=True, exist_ok=True)
        render_icon(size, round_mask=False).save(out_dir / "ic_launcher.png")
        render_icon(size, round_mask=True).save(out_dir / "ic_launcher_round.png")
        print(f"Generated {folder} icons ({size}x{size})")
    write_adaptive_xmls()
    print("Generated modern aurora adaptive icon XML drawables")


if __name__ == "__main__":
    main()
