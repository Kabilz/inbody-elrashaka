"""Puts the store's logo, phone, address and QR code on the slimming product boxes.

    python design/slimming-boxes/render.py      -> public/products/box-<name>.webp

Positions are in a 2000 x 2000 frame, measured on each original picture.
"""
import pathlib
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
PRODUCTS = ROOT / "public" / "products"
PHONE, SITE = "0591 640 335", "spiritoffitness.shop"
LOGO = Image.open(ROOT / "design/store-cards/logo.png").convert("RGBA")
FONT = r"C:\Windows\Fonts\bahnschrift.ttf"


def front(x, y): return 460 + x / 1.5, 360 + y / 1.5
def base(x, y): return 460 + (x - 910) / 1.5, 1260 + y / 1.5
def foot(x, y): return 1060 + (x - 910) / 1.8, 1460 + (y - 668) / 1.8


def mask_of(poly):
    """Antialiased mask of a polygon."""
    m = np.zeros((2000, 2000), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(poly) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m.astype(np.float32)[..., None] / 255


def erase(img, quad, poly=None):
    """Repaints a quad from the plain surface just above and below it."""
    w, h = 400, 400
    M = cv2.getPerspectiveTransform(np.float32(quad), np.float32([[0, 0], [w, 0], [w, h], [0, h]]))
    flat = cv2.warpPerspective(img, M, (w, h), flags=cv2.INTER_LINEAR)
    top, bottom = (cv2.GaussianBlur(flat[r].mean(0)[None], (31, 1), 0)[0] for r in (slice(0, 6), slice(-6, None)))
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    fill = cv2.warpPerspective(top[None] * (1 - t) + bottom[None] * t, np.linalg.inv(M), (2000, 2000), borderMode=cv2.BORDER_REPLICATE)
    m = mask_of(poly or quad)
    return img * (1 - m) + fill * m


def place(img, art, quad):
    a = np.array(art).astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255
    h, w = a.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(quad))
    a = cv2.warpPerspective(a, M, (2000, 2000), flags=cv2.INTER_AREA)
    return img * (1 - a[..., 3:] / 255) + a[..., :3]


def tilted(view, cx, top, bottom, w, s_top, s_bottom):
    l, r = -w / 2, w / 2
    return [view(cx + l, top + s_top * l), view(cx + r, top + s_top * r),
            view(cx + r, bottom + s_bottom * r), view(cx + l, bottom + s_bottom * l)]


def qr_art():
    q = cv2.QRCodeEncoder.create().encode("https://" + SITE)
    q = q[q.min(1) == 0][:, q.min(0) == 0]
    n, s, pad = len(q), 10, 20
    im = Image.new("RGBA", (n * s + 2 * pad,) * 2)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, im.width - 1, im.height - 1), 18, fill="white")
    for y, x in zip(*np.where(q == 0)):
        d.rectangle((pad + x * s, pad + y * s, pad + x * s + s - 1, pad + y * s + s - 1), fill="#173F12")
    return im


def text_art(text, weight):
    f = ImageFont.truetype(FONT, 100)
    f.set_variation_by_axes([weight, 100])
    l, t, r, b = f.getbbox(text)
    cap = f.getbbox("0")
    im = Image.new("RGBA", (r - l, 130))
    ImageDraw.Draw(im).text((-l, 10 - cap[1]), text, font=f, fill="white")
    return im


def text(img, words, p0, p1, cap, weight=500):
    """Writes words with the digit height `cap`, its top running from p0 to p1."""
    art = text_art(words, weight)
    digits = ImageFont.truetype(FONT, 100)
    digits.set_variation_by_axes([weight, 100])
    b = digits.getbbox("0")
    k = cap / (b[3] - b[1])
    (x0, y0), (x1, y1) = p0, p1
    return place(img, art, [(x0, y0 - 10 * k), (x1, y1 - 10 * k), (x1, y1 + 120 * k), (x0, y0 + 120 * k)])


def load(path):
    return np.array(Image.open(path).convert("RGB").resize((2000, 2000), Image.LANCZOS)).astype(np.float32)


def save(img, name, crop=(0, 0, 2000, 2000)):
    out = Image.fromarray(np.clip(img, 0, 255).round().astype(np.uint8)).resize((1000, 1000), Image.LANCZOS, crop)
    out.save(PRODUCTS / f"box-{name}.webp", quality=92, method=6)


# strip: left, right, top at both, lower corners, tip | logo side: centre, top, bottom | qr: left, right, 4 heights | foot: shift
BOXES = {
    "women-pant": ("1369603948.webp", (403, 738, 52, 85, 428, 456, 583, 500), (1088, 185, 492), (1353, 1602, 270, 258, 522, 507), (0, 0)),
    "men-vest": ("2066189049.webp", (375, 655, 27, 53, 410, 434, 523, 480), (1067, 207, 514), (1304, 1557, 293, 282, 547, 532), (-5, 28)),
    "men-suit": ("1185012724.png", (399, 732, 42, 72, 416, 442, 577, 491), (1080, 193, 497), (1357, 1608, 279, 266, 530, 516), (-3, 11)),
    "women-vest": ("54571649-2.png", (371, 656, 31, 57, 415, 438, 523, 490), (1070, 190, 495), (1294, 1547, 276, 263, 530, 516), (-3, 9)),
}

for name, (src, strip, side, qr, (dx, dy)) in BOXES.items():
    img = load(PRODUCTS / src)
    l, r, tl, tr, cl, cr, tip, ty = strip
    img = erase(img, [front(l + 24, tl + 22), front(r - 20, tr + 10), front(r - 20, cr - 45), front(l + 24, cl - 28)])
    m = mask_of([front(l, tl), front(r, tr), front(r, cr), front(tip, ty), front(l, cl)]) * 0.66
    img = img * (1 - m) + 255 * m
    cx, top = (l + r) / 2, (tl + tr) / 2
    h = min(ty - 66 - top, (r - l) * .84 / .755)
    mid = (top + ty) / 2 - 9
    img = place(img, LOGO, tilted(front, cx, mid - h / 2, mid + h / 2, h * .755, .09, .055))

    cx, top, bottom = side
    img = erase(img, tilted(base, cx, top, bottom, 214, .19, .28))
    img = place(img, LOGO, tilted(base, cx, top + 6, bottom - 4, 196, .19, .28))

    l, r, a, b, c, d = qr
    img = erase(img, [base(l - 6, a - 12), base(r + 5, b - 12), base(r + 5, d + 14), base(l - 6, c + 14)])
    img = place(img, qr_art(), [base(l - 2, a - 4), base(r + 2, b - 4), base(r + 2, d + 4), base(l - 2, c + 4)])

    F = lambda x, y: foot(x + dx, y + dy)
    img = erase(img, [F(1070, 715), F(1710, 680), F(1710, 840), F(1070, 892)],
                [F(1201, 722), F(1700, 692), F(1700, 837), F(1074, 887), F(1074, 806), F(1201, 798)])
    img = text(img, PHONE, F(1212, 734), F(1652, 705), 29)
    img = text(img, SITE, F(1090, 820), F(1690, 778), 25)
    save(img, name, (276, 296, 1716, 1736))

# The women's suit picture came with the logo in place: only the contact details and the code change.
img = load(pathlib.Path(__file__).parent / "women-suit.webp")
X2 = lambda x, y: (2 * x, 2 * y)
img = erase(img, [X2(308, 752), X2(431, 750), X2(431, 884), X2(308, 889)])
img = place(img, qr_art(), [X2(310, 760), X2(429, 757), X2(429, 875), X2(310, 881)])
img = erase(img, [X2(604, 785), X2(840, 772), X2(840, 852), X2(604, 868)],
            [X2(636, 790), X2(838, 780), X2(838, 850), X2(604, 863), X2(604, 830), X2(636, 828)])
img = text(img, PHONE, X2(641, 797), X2(825, 791), 45, 700)
img = text(img, SITE, X2(610, 837), X2(832, 824), 36, 700)
save(img, "women-suit")
