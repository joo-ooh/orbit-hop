"""Puts each raw capture into captioned store frames: App Store (1320x2868) and Google Play (1080x1920).

Run from the project root: `npm run store-shots` (captures and frames Korean and English).
  python3 scripts/frame_screenshots.py            Korean  -> store/screenshots/, store/play/screenshots/
  python3 scripts/frame_screenshots.py --lang en  English -> store/screenshots/en/, store/play/screenshots/en/
Edit CAPTIONS to change the copy.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
LANG = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "ko"
RAW = ROOT / "store/screenshots/raw" / LANG
SUB = "" if LANG == "ko" else LANG  # Korean stays at the top level, other languages get a subfolder
OUT = ROOT / "store/screenshots" / SUB
FONT = ROOT / "resources/fonts/BlackHanSans-Regular.ttf"

# output sets: App Store (iPhone 6.9") and Google Play (phone, at most 2:1)
# App Store Connect now asks for the "medium" Dynamic Island iPhone size (6.3", 1206x2622);
# the 6.9" set (1320x2868) stays for when that slot is offered
SIZES = {
    "app-store-6.9": (1320, 2868, OUT),
    "app-store-6.3": (1206, 2622, OUT / "6.3"),
    "google-play": (1080, 1920, ROOT / "store/play/screenshots" / SUB),
}
TOP, BOTTOM = (58, 29, 79), (23, 15, 46)
INK, APRICOT = (246, 238, 252), (255, 179, 107)

CAPTIONS = {
    "ko": {
        "1-menu.png": ("탭 한 번으로", "궤도를 건너뛰세요"),
        "2-play.png": ("가장자리를 스치면", "PERFECT 콤보"),
        "3-skip.png": ("행성을 건너뛰면", "보너스 점수"),
        "4-zone.png": ("10개의 우주 구역", "어디까지 갈 수 있을까?"),
        "5-howto.png": ("규칙은 간단해요", "링이 사라지기 전에 점프"),
    },
    "en": {
        "1-menu.png": ("One tap to", "hop between orbits"),
        "2-play.png": ("Graze the edge for", "PERFECT combos"),
        "3-skip.png": ("Skip a planet for", "bonus points"),
        "4-zone.png": ("10 cosmic zones", "How far can you go?"),
        "5-howto.png": ("Easy to learn,", "hard to master"),
    },
}[LANG]


def frame(raw_path, lines, W, H):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        d.line([(0, y), (W, y)], fill=tuple(round(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3)))

    k = W / 1320  # layout was designed at 1320 wide
    # 112 px at 1320 wide, smaller when a line would not fit inside the side margins (longer English lines)
    size = round(112 * k)
    while size > 40 and max(d.textlength(line, font=ImageFont.truetype(str(FONT), size)) for line in lines) > W * 0.9:
        size -= 2
    font = ImageFont.truetype(str(FONT), size)
    d.text((W / 2, H * 250 / 2868), lines[0], font=font, fill=INK, anchor="mm")
    d.text((W / 2, H * 390 / 2868), lines[1], font=font, fill=APRICOT, anchor="mm")

    shot = Image.open(raw_path).convert("RGB")
    y = round(H * 540 / 2868)
    sw = min(round(1040 * k), round((H - y - H * 0.016) * shot.width / shot.height))
    sh = round(shot.height * sw / shot.width)
    shot = shot.resize((sw, sh), Image.LANCZOS)
    x = (W - sw) // 2
    radius = round(64 * sw / 1040)
    border = max(3, round(6 * k))
    mask = Image.new("L", (sw, sh), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, sw - 1, sh - 1], radius=radius, fill=255)
    d.rounded_rectangle([x - border, y - border, x + sw + border - 1, y + sh + border - 1], radius=radius + border, fill=(90, 62, 120))
    img.paste(shot, (x, y), mask)
    return img


if __name__ == "__main__":
    for W, H, folder in SIZES.values():
        folder.mkdir(parents=True, exist_ok=True)
        for name, lines in CAPTIONS.items():
            src = RAW / name
            if not src.exists():
                print("missing", src)
                continue
            frame(src, lines, W, H).save(folder / name)
            print("wrote", folder / name)
