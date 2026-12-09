"""Draws the optional App Store creative assets (no text, so one image serves every language):

  store/app-store-art/header-3840x1646.png    "Product page header" (21:9)
  store/app-store-art/search-3840x2560.png    "Search results" (3:2)
  store/app-store-art/universal-5244x2950.png "Universal asset", usable for both (16:9)

The scene is the game's key moment: the spark leaves its planet's orbit and grazes the next
planet's orbit for a PERFECT. It is fitted inside Apple's "art safe area" for each size;
outside it there is only atmosphere (sky, nebula, stars, distant planets), which may be cropped.

Run from the project root:  python3 scripts/make_store_banners.py
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

from make_art import APRICOT, INK, PLANET, PLANET_2, ROSE, VOID, VOID_2, glow, lerp, sphere

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "store/app-store-art"

# (width, height, safe area x, y, w, h) from App Store Connect's creative asset specifications
ASSETS = {
    "header-3840x1646.png": (3840, 1646, (1097, 493, 1646, 661)),
    "search-3840x2560.png": (3840, 2560, (836, 765, 2168, 1030)),
    "universal-5244x2950.png": (5244, 2950, (1921, 660, 1402, 962)),
}
DUSK = (36, 22, 64)


def scene_geometry():
    """The scene in abstract units: main planet at the origin, everything else relative to it."""
    r1 = 1.0                      # main planet radius
    o1 = r1 * 1.75                # its orbit
    a0 = math.radians(60)         # where the spark leaves the orbit (lower right)
    p0 = (math.cos(a0) * o1, math.sin(a0) * o1)
    d = (math.cos(math.radians(-28)), math.sin(math.radians(-28)))  # flight direction: up and to the right
    n = (-d[1], d[0])
    r2 = 0.55                     # next planet radius
    o2 = r2 * 1.75                # its orbit
    graze = 0.8 * o2              # how close the straight path passes its center (a PERFECT graze)
    run = 4.3                     # distance along the path to the point of closest approach
    c2 = (p0[0] + d[0] * run - n[0] * graze, p0[1] + d[1] * run - n[1] * graze)
    entry = run - math.sqrt(o2 * o2 - graze * graze)
    hit = (p0[0] + d[0] * entry, p0[1] + d[1] * entry)
    return dict(r1=r1, o1=o1, a0=a0, p0=p0, d=d, r2=r2, o2=o2, c2=c2, hit=hit)


def fit(geo, box):
    """Scale and offset so the whole scene (both orbits plus glow) sits centered in the safe box."""
    g = geo
    pad = 1.12  # room for glow and the sparkle burst
    xs = [-g["o1"] * pad, g["o1"] * pad, g["c2"][0] - g["o2"] * pad, g["c2"][0] + g["o2"] * pad]
    ys = [-g["o1"] * pad, g["o1"] * pad, g["c2"][1] - g["o2"] * pad, g["c2"][1] + g["o2"] * pad]
    bx, by, bw, bh = box
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    k = min(bw / w, bh / h)
    ox = bx + (bw - w * k) / 2 - min(xs) * k
    oy = by + (bh - h * k) / 2 - min(ys) * k
    return lambda p: (ox + p[0] * k, oy + p[1] * k), k


def sky(W, H, seed):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):  # deep space at the top, warmer violet at the bottom, like the game's first zone
        d.line([(0, y), (W, y)], fill=lerp(VOID, VOID_2, y / (H - 1)))
    canvas = img.convert("RGBA")
    rnd = random.Random(seed)
    # nebula clouds (outside the safe area is fine: they are atmosphere)
    for cx, cy, r, col, a in [(0.18, 0.75, 0.45, (120, 60, 150), 70), (0.85, 0.2, 0.4, (40, 90, 140), 60), (0.55, 0.55, 0.35, (150, 70, 110), 35)]:
        glow(canvas, cx * W, cy * H, r * max(W, H) * 0.5, col, a)
    d = ImageDraw.Draw(canvas)
    for _ in range(int(W * H / 9000)):
        x, y = rnd.random() * W, rnd.random() * H
        rr = rnd.random() * 2.2 * W / 3840 + 0.6
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=INK + (rnd.randint(50, 190),))
    return canvas


def distant_planets(canvas, box, seed):
    """Small, dim planets outside the safe area for depth."""
    W, H = canvas.size
    bx, by, bw, bh = box
    rnd = random.Random(seed)
    spots = [(0.07, 0.25), (0.93, 0.78), (0.2, 0.9), (0.8, 0.12)]
    for (fx, fy), hue in zip(spots, [((227, 166, 255), (118, 70, 201)), ((182, 242, 138), (47, 158, 120)), ((255, 211, 110), (224, 114, 58)), ((143, 211, 255), (59, 91, 214))]):
        x, y = fx * W, fy * H
        if bx - 40 < x < bx + bw + 40 and by - 40 < y < by + bh + 40:
            continue
        r = H * (0.035 + rnd.random() * 0.025)
        dim = tuple(round(c * 0.55) for c in hue[0]), tuple(round(c * 0.5) for c in hue[1])
        glow(canvas, x, y, r * 2, dim[0], 40)
        canvas.alpha_composite(sphere(round(r * 2), *dim), (round(x - r), round(y - r)))


def dashed_circle(d, c, r, color, width, dashes=48):
    for i in range(dashes):
        a = 360 * i / dashes
        d.arc([c[0] - r, c[1] - r, c[0] + r, c[1] + r], a, a + 360 / dashes * 0.55, fill=color, width=width)


def planet(canvas, c, r, colors, glow_alpha):
    glow(canvas, c[0], c[1], r * 1.9, colors[0], glow_alpha)
    canvas.alpha_composite(sphere(round(r * 2), *colors), (round(c[0] - r), round(c[1] - r)))
    # surface bands, clipped to the planet
    bands = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    bd = ImageDraw.Draw(bands)
    for k in (-0.45, 0.0, 0.45):
        bd.ellipse([c[0] - r * 1.2, c[1] + k * r - r * 0.1, c[0] + r * 1.2, c[1] + k * r + r * 0.1], outline=(255, 255, 255, 40), width=max(2, round(r * 0.16)))
    mask = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(mask).ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=255)
    canvas.paste(Image.alpha_composite(canvas, bands), (0, 0), mask)


def scene(canvas, box):
    g = scene_geometry()
    to, k = fit(g, box)
    c1, c2 = to((0, 0)), to(g["c2"])
    r1, o1, r2, o2 = g["r1"] * k, g["o1"] * k, g["r2"] * k, g["o2"] * k
    line_w = max(3, round(k * 0.05))

    # next planet: dashed apricot orbit, as the game marks the planet to land on
    planet(canvas, c2, r2, PLANET_2, 90)
    d = ImageDraw.Draw(canvas)
    dashed_circle(d, c2, o2, APRICOT + (210,), line_w)

    # main planet with its solid orbit
    planet(canvas, c1, r1, PLANET, 110)
    d = ImageDraw.Draw(canvas)
    d.ellipse([c1[0] - o1, c1[1] - o1, c1[0] + o1, c1[1] + o1], outline=INK + (200,), width=line_w)

    # trail: along the orbit, then straight out of it to the grazing point
    trail = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    td = ImageDraw.Draw(trail)
    pts = []
    for i in range(40):  # arc part (the spark was circling, angle decreasing toward the launch point)
        a = g["a0"] + math.radians(95) * (1 - i / 39)
        pts.append((c1[0] + math.cos(a) * o1, c1[1] + math.sin(a) * o1))
    p0, hit = to(g["p0"]), to(g["hit"])
    for i in range(1, 61):  # straight flight
        t = i / 60
        pts.append((p0[0] + (hit[0] - p0[0]) * t, p0[1] + (hit[1] - p0[1]) * t))
    n = len(pts)
    for i in range(1, n):
        t = i / (n - 1)
        w = k * (0.04 + 0.2 * t)
        col = lerp(ROSE, APRICOT, t) + (round(30 + 225 * t),)
        td.line([pts[i - 1], pts[i]], fill=col, width=max(2, round(w)))
        td.ellipse([pts[i][0] - w / 2, pts[i][1] - w / 2, pts[i][0] + w / 2, pts[i][1] + w / 2], fill=col)
    canvas.alpha_composite(trail.filter(ImageFilter.GaussianBlur(k * 0.01)))

    # the spark at the moment it grazes the orbit: glow, white dot, sparkle burst
    glow(canvas, hit[0], hit[1], k * 0.45, APRICOT, 220)
    d = ImageDraw.Draw(canvas)
    dot = k * 0.15
    d.ellipse([hit[0] - dot, hit[1] - dot, hit[0] + dot, hit[1] + dot], fill=(255, 255, 255, 255))
    rnd = random.Random(5)
    for _ in range(26):
        a, dist = rnd.random() * math.tau, k * (0.25 + rnd.random() * 0.45)
        x, y = hit[0] + math.cos(a) * dist, hit[1] + math.sin(a) * dist
        rr = k * (0.012 + rnd.random() * 0.03)
        col = [(255, 255, 255), APRICOT, ROSE, (122, 240, 200)][rnd.randrange(4)]
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=col + (rnd.randint(150, 255),))


def make(name, W, H, box):
    canvas = sky(W, H, seed=W + H)
    distant_planets(canvas, box, seed=H)
    scene(canvas, box)
    OUT.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(OUT / name)  # no alpha channel: App Store Connect refuses transparency
    print("wrote", OUT / name)


if __name__ == "__main__":
    for name, (W, H, box) in ASSETS.items():
        make(name, W, H, box)
