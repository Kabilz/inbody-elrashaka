"""Renders the store's own package and offer pictures into public/products/card-<id>.webp

    python design/store-cards/render.py [id ...]

A price is drawn into the two subscription pictures: change it here too when it changes in the store.
"""
import pathlib, subprocess, sys, tempfile, urllib.parse
from PIL import Image

HERE = pathlib.Path(__file__).parent.resolve()
OUT = HERE.parents[1] / "public" / "products"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"


def card(t, n, name, **kw):
    return dict(k="card", t=t, n=n, name=name, **kw)


CARDS = {
    "472649270": card("slim", 3, "تنحيف"),
    "2141662678": card("slim", 3, "تنحيف|+ شد", kind="كورس"),
    "1939308842": card("slim", 5, "تنحيف|+ تثبيت"),
    "678503017": card("slim", 3, "الرشاقة"),
    "717331622": card("slim", 3, "خفة|ورشاقة"),
    "500677248": card("slim", 5, "جمال|+ رشاقة"),
    "1032346854": card("slim", 6, "جسم|متناسق"),
    "305055683": card("slim", 6, "أخف|وأجمل"),
    "268356660": card("slim", 12, "التحول|الشامل"),
    "1404627536": card("slim", 12, "الرشاقة|والجمال|والصحة"),
    "1150237025": card("health", 12, "الرشاقة|والصحة"),
    "834133253": card("health", 9, "صحتي"),
    "1285785840": card("power", 3, "الضخامة|العضلية|الطبيعية"),
    "895564773": card("power", 3, "من النحافة|للقوة"),
    "135162064": card("power", 6, "العضلات|الفولاذية"),
    "662445755": card("kids", 3, "أبطال|الرشاقة|الصغار"),
    "675032309": card("kids", 3, "الصحة|للأطفال", kind="رحلة"),
    "1553390597": card("kids", 5, "طفل قوي|ورشيق"),
    "1249658435": card("kids", 6, "النمو|الصحي"),
    "689533630": card("kids", 12, "صحتهم|أولًا"),
    "340283114": dict(k="price", n=1, p=1500),
    "302874082": dict(k="price", n=3, p=3000),
    "641755062": dict(k="snack"),
}

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    for pid in sys.argv[1:] or CARDS:
        shot = pathlib.Path(tmp) / f"{pid}.png"
        url = (HERE / "card.html").as_uri() + "?" + urllib.parse.urlencode(CARDS[pid])
        subprocess.run([EDGE, "--headless=new", f"--user-data-dir={tmp}/edge", "--hide-scrollbars",
                        "--allow-file-access-from-files", "--virtual-time-budget=4000",
                        "--window-size=1000,1000", f"--screenshot={shot}", url],
                       check=True, capture_output=True)
        Image.open(shot).convert("RGB").save(OUT / f"card-{pid}.webp", quality=88, method=6)
