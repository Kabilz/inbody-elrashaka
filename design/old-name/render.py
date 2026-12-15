"""Replaces the former shop name on the pictures of hidden products.

    python design/old-name/render.py      -> public/products/<id>-rr.webp

Pictures are enlarged to a 1000 px long side first; every position is in that size.
"""
import pathlib
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
PRODUCTS = ROOT / "public" / "products"
PHONE, SITE = "0591640335", "spiritoffitness.shop"
LOGO = Image.open(ROOT / "design/store-cards/logo.png").convert("RGBA")


def load(pid):
    im = Image.open(PRODUCTS / f"{pid}.webp").convert("RGB")
    k = 1000 / max(im.size)
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def save(im, pid):
    im.save(PRODUCTS / f"{pid}-rr.webp", quality=92, method=6)


def wipe(im, box, color=None):
    """Fills a box on a plain surface with the surface's own colour."""
    if color is None:
        a = np.array(im.crop(box)).reshape(-1, 3)
        color = tuple(int(v) for v in np.median(np.concatenate([a[:im.width // 9], a[-im.width // 9:]]), 0))
    ImageDraw.Draw(im).rectangle(box, fill=color)


def pill(im, box, color):
    """A fully rounded plate with smooth edges."""
    w, h = box[2] - box[0], box[3] - box[1]
    m = Image.new("L", (w * 4, h * 4))
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 4 - 1, h * 4 - 1), h * 2, fill=255)
    im.paste(color, box[:2], m.resize((w, h), Image.LANCZOS))


def logo(im, cx, top, height):
    art = LOGO.resize((round(height * LOGO.width / LOGO.height), round(height)), Image.LANCZOS)
    im.paste(art, (round(cx - art.width / 2), round(top)), art)


def words(text, box, color, weight=500):
    """The text, drawn large and fitted inside the box."""
    f = ImageFont.truetype(r"C:\Windows\Fonts\bahnschrift.ttf", 120)
    f.set_variation_by_axes([weight, 100])
    l, t, r, b = f.getbbox(text)
    art = Image.new("RGBA", (r - l, b - t), color + (0,))
    ImageDraw.Draw(art).text((-l, -t), text, font=f, fill=color)
    w, h = box[2] - box[0], box[3] - box[1]
    k = min(w / art.width, h / art.height)
    return art.resize((round(art.width * k), round(art.height * k)), Image.LANCZOS)


def centre(im, art, box):
    im.paste(art, (round((box[0] + box[2] - art.width) / 2), round((box[1] + box[3] - art.height) / 2)), art)


# Two-pack offers: the old logo sits alone on the white corner.
for pid in "661905024 357814605 303419847 1383650079 1324983853 844400321 407387013".split():
    im = load(pid)
    wipe(im, (36, 30, 290, 176), (255, 255, 255))
    logo(im, 136, 26, 206)
    save(im, pid)

# Everest coffee: a taller white plate covers the old one.
im = load("401277867")
plate = Image.new("L", (960, 720))
ImageDraw.Draw(plate).rounded_rectangle((0, 0, 959, 719), 80, fill=255)
plate = plate.resize((240, 180), Image.LANCZOS)
im.paste((240, 242, 240), (40, 164), plate)
logo(im, 160, 172, 164)
save(im, "401277867")

# Light Coffee: logo, phone and address.
im = load("83846297")
wipe(im, (24, 28, 116, 160), (255, 255, 255))
logo(im, 72, 18, 148)
for text, box in ((PHONE, (97, 921, 240, 942)), ("www." + SITE, (30, 948, 264, 977))):
    wipe(im, (box[0] + 12, box[1] + 1, box[2] - 12, box[3] - 1), (255, 255, 255))
    pill(im, (box[0], box[1], box[2], box[3]), (255, 255, 255))
    inner = (box[0] + 9, box[1] + 3, box[2] - 10, box[3] - 3)
    centre(im, words(text, inner, (64, 66, 70)), inner)
save(im, "83846297")

# Free body check: logo on the white tag, address up the right edge.
for pid in ("1438598999", "452931798"):
    im = load(pid)
    wipe(im, (24, 18, 124, 146), (255, 255, 255))
    logo(im, 74, 20, 128)
    a = np.array(im)
    m = np.zeros(a.shape[:2], np.uint8)
    zone = a[712:920, 936:968]
    m[712:920, 936:968] = ((zone.min(2) > 70) * 255).astype(np.uint8)
    m = cv2.dilate(m, np.ones((7, 7), np.uint8))
    im = Image.fromarray(cv2.inpaint(a, m, 5, cv2.INPAINT_TELEA))
    art = words(SITE, (0, 0, 190, 22), (255, 255, 255)).rotate(90, expand=True)
    centre(im, art, (940, 715, 966, 912))
    save(im, pid)

# White Friday: logo on the tag and the name in the yellow bar.
im = load("826284487")
wipe(im, (94, 12, 200, 152), (255, 255, 255))
logo(im, 147, 12, 142)
a = np.array(im)
a[506:548, 108:454] = np.median(a[506:548, 96:107], 1, keepdims=True)  # the bar's own rows, carried across
im = Image.fromarray(a)
art = Image.open(pathlib.Path(__file__).parent / "name.png")  # drawn from name.html: Pillow alone cannot join Arabic letters
art = art.resize((round(art.width * 35 / art.height), 35), Image.LANCZOS)
centre(im, art, (112, 507, 450, 547))
save(im, "826284487")

# Collagen offer: phone and address.
im = load("1948082215")
for text, box in ((PHONE, (60, 947, 152, 960)), ("www." + SITE, (17, 965, 167, 982))):
    pill(im, box, (248, 248, 248))
    inner = (box[0] + 5, box[1] + 1, box[2] - 5, box[3] - 1)
    centre(im, words(text, inner, (24, 60, 34)), inner)
save(im, "1948082215")
