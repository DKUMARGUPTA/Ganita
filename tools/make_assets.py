# Generates eGanita brand assets: og.png (1200x630 social card) + PWA icons.
# Run: python3 tools/make_assets.py   (from repo root)
from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FD = "/usr/share/fonts/truetype/dejavu/"
SERIF_B = FD + "DejaVuSerif-Bold.ttf"
SANS_B = FD + "DejaVuSans-Bold.ttf"
MONO_B = FD + "DejaVuSansMono-Bold.ttf"

INK = (11, 18, 32)
AMBER = (246, 180, 14)
TEAL = (20, 144, 112)
PINK = (255, 93, 143)
CHALK = (234, 244, 236)
SOFT = (157, 180, 166)
PAPER = (246, 250, 243)
PINKINK = (143, 31, 68)


def blob(img, cx, cy, r, color, alpha):
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color + (alpha,))
    img.alpha_composite(ov)


def logo(d, cx, cy, r):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=AMBER, width=max(3, r // 8))
    x = int(r * 0.52)
    d.line([cx - x, cy - x, cx + x, cy + x], fill=TEAL, width=max(4, r // 6))
    d.line([cx + x, cy - x, cx - x, cy + x], fill=TEAL, width=max(4, r // 6))
    d.ellipse([cx - r * 0.11, cy - r * 0.11, cx + r * 0.11, cy + r * 0.11], fill=PINK)


def make_og():
    img = Image.new("RGBA", (1200, 630), INK + (255,))
    blob(img, 1020, 60, 420, TEAL, 60)
    blob(img, 60, 600, 380, PINK, 36)
    d = ImageDraw.Draw(img)
    logo(d, 100, 100, 34)
    d.text((152, 72), "eGanita", font=ImageFont.truetype(SANS_B, 34), fill=SOFT)

    d.text((80, 200), "Math concepts,", font=ImageFont.truetype(SERIF_B, 62), fill=CHALK)
    d.text((80, 284), "in your language.", font=ImageFont.truetype(SERIF_B, 62), fill=AMBER)
    d.text((84, 400), "16 lessons · 30 languages · arena · logic lab",
           font=ImageFont.truetype(SANS_B, 24), fill=SOFT)
    d.text((84, 442), "100% free · offline · no tracking", font=ImageFont.truetype(SANS_B, 24), fill=TEAL)

    # right: paper card with a worked example
    card = Image.new("RGBA", (420, 330), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([0, 0, 419, 329], 18, fill=PAPER + (255,), outline=(29, 50, 38, 255), width=3)
    cd.text((30, 24), "43 × 56", font=ImageFont.truetype(MONO_B, 40), fill=(24, 42, 32))
    cd.text((30, 88), "units  3 × 6 = 18", font=ImageFont.truetype(MONO_B, 26), fill=(76, 99, 85))
    cd.text((30, 132), "cross  4×6 + 3×5 = 39", font=ImageFont.truetype(MONO_B, 26), fill=(76, 99, 85))
    cd.text((30, 176), "left   4 × 5 = 20", font=ImageFont.truetype(MONO_B, 26), fill=(76, 99, 85))
    cd.line([30, 228, 390, 228], fill=(207, 230, 212), width=2)
    cd.text((30, 246), "43 × 56 = 2408 ✓", font=ImageFont.truetype(MONO_B, 34), fill=(11, 107, 69))
    img.alpha_composite(card, (720, 170))

    d.text((726, 520), "dkumargupta.github.io/Ganita", font=ImageFont.truetype(SANS_B, 22), fill=SOFT)
    img.convert("RGB").save(os.path.join(ROOT, "og.png"), "PNG")
    print("og.png", img.size)


def make_icon(size, name):
    img = Image.new("RGBA", (size, size), INK + (255,))
    d = ImageDraw.Draw(img)
    logo(d, size // 2, size // 2, int(size * 0.36))
    img.convert("RGB").save(os.path.join(ROOT, "icons", name), "PNG")
    print(name, img.size)


os.makedirs(os.path.join(ROOT, "icons"), exist_ok=True)
make_og()
make_icon(512, "icon-512.png")
make_icon(192, "icon-192.png")

# verify non-blank
for f in ("og.png", "icons/icon-512.png", "icons/icon-192.png"):
    im = Image.open(os.path.join(ROOT, f)).convert("L")
    h = im.histogram()
    ratio = 1 - h[255] / sum(h)
    assert im.size[0] > 0 and ratio > 0.02, f"{f} looks blank ({ratio})"
    print(f"verify {f}: {im.size} non-white {ratio:.2f}")
