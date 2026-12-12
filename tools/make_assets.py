#!/usr/bin/env python3
"""Rebuild site images and font subsets from the game folders (box-only helper; not needed to host the site)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "img")
os.makedirs(IMG, exist_ok=True)

def webp(src, dst, size=None, q=80):
    im = Image.open(src).convert("RGB")  # re-encoding drops all metadata
    if size:
        im = im.resize(size, Image.LANCZOS)
    p = os.path.join(IMG, dst)
    im.save(p, "WEBP", quality=q, method=6)
    print(dst, im.size, os.path.getsize(p))

RR = "/workspace/reel-rogue/store/screenshots/play/"
for n, d in [("01_home", "rr-home"), ("02_nebula_carousel", "rr-board"), ("04_blackjack", "rr-blackjack"),
             ("06_workshop", "rr-workshop"), ("03_boss_count_umbra", "rr-boss"), ("08_gem_mill", "rr-gem-mill")]:
    webp(RR + n + ".png", d + ".webp", (360, 640), 78)

webp("/workspace/colony-golf-public/ColonyGolf/About/Preview.png", "cg-preview.webp", (1024, 576), 80)

SR = "/workspace/street-racer/shots-v0.15/after/"
webp(SR + "race_downtown_night.png", "sr-night.webp", (1024, 576), 80)
webp(SR + "race_harbor_sunset.png", "sr-sunset.webp", (1024, 576), 80)
webp(SR + "garage_wheels.png", "sr-garage.webp", (1024, 576), 80)
webp(SR + "lineup_race_scale.png", "sr-lineup.webp", (1024, 576), 80)
webp(SR + "race_downtown_day.png", "sr-day.webp", (1024, 576), 80)
webp(SR + "menus/challenge_1280x720.png", "sr-rival.webp", (1024, 576), 80)

# Colony Golf course-kit sprites (mod art, RGBA)
TX = "/workspace/colony-golf-public/ColonyGolf/Textures/Things/Building/ColonyGolf/"
for n, d in [("GolfTrophy", "kit-trophy"), ("GolfCart_east", "kit-cart"), ("Windsock_1", "kit-windsock"),
             ("GolfBagRack_south", "kit-bags"), ("Scoreboard_south", "kit-board"), ("Hedge", "kit-hedge")]:
    im = Image.open(TX + n + ".png").convert("RGBA")
    bb = im.getbbox(); im = im.crop(bb)
    p = os.path.join(IMG, d + ".webp"); im.save(p, "WEBP", quality=88, method=6, lossless=False)
    print(d, im.size, os.path.getsize(p))

# fonts: Latin subsets as woff2
GF = "/usr/share/fonts/truetype/sand-box/google/"
UNI = "U+0020-007E,U+00A0-00FF,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+00A9"
def sub(src, dst):
    opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = ["*"]; opts.desired_subset = None
    f = TTFont(src)
    s = subset.Subsetter(opts)
    s.populate(unicodes=subset.parse_unicodes(UNI)); s.subset(f)
    f.flavor = "woff2"; p = os.path.join(ROOT, "fonts", dst); f.save(p); print(dst, os.path.getsize(p))
sub(GF + "Bungee/Bungee-Regular.ttf", "bungee-latin.woff2")
sub(GF + "Figtree/Figtree-VariableFont_wght.ttf", "figtree-latin.woff2")
