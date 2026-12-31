"""Buat overlay sorotan untuk ilustrasi Servier di public/organ/ (gambar asli tidak diubah).

Tiap overlay = PNG seukuran gambar asli: bagian LAIN diredupkan (krem semi-transparan) dan bagian yang
disorot diberi garis tepi oranye #E8590C. Di video, overlay ditumpuk di atas gambar asli.
Jalankan: python3 tools/organ_hl.py   (hasil: public/organ/hl/<gambar>_<bagian>.png)
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "organ")
OUT = os.path.join(ROOT, "hl")
DIM = (255, 247, 239, 165)
ORANGE = (232, 89, 12, 255)


def load(name):
    im = Image.open(os.path.join(ROOT, name)).convert("RGBA")
    return im, np.array(im).astype(int)


def morph(mask, close=0, open_=0):
    m = Image.fromarray((mask * 255).astype(np.uint8))
    if close:
        m = m.filter(ImageFilter.MaxFilter(close)).filter(ImageFilter.MinFilter(close))
    if open_:
        m = m.filter(ImageFilter.MinFilter(open_)).filter(ImageFilter.MaxFilter(open_))
    return np.array(m) > 127


def poly(size, pts):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return np.array(m) > 127


def ellipse(size, cx, cy, rx, ry):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
    return np.array(m) > 127


def fill_holes(mask):
    """Fill enclosed holes (white highlights inside a part): flood the background from the border."""
    m = Image.fromarray(np.pad(mask, 1).astype(np.uint8) * 255).copy()
    ImageDraw.floodfill(m, (0, 0), 128)
    bg = np.array(m)[1:-1, 1:-1] == 128
    return ~bg


def keep_big(mask, core=25):
    """Drop small/thin stray pieces: keep only components that contain a core of at least `core` px
    (morphological reconstruction: erode to the cores, then grow back inside the mask)."""
    ys, xs = np.nonzero(mask)
    if ys.size == 0:
        return mask
    y0, y1, x0, x1 = max(ys.min() - 2, 0), ys.max() + 3, max(xs.min() - 2, 0), xs.max() + 3
    sub = mask[y0:y1, x0:x1]
    m_img = Image.fromarray((sub * 255).astype(np.uint8))
    marker = np.array(m_img.filter(ImageFilter.MinFilter(core | 1))) > 127
    for _ in range(600):
        grown = (np.array(Image.fromarray((marker * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 127) & sub
        if (grown == marker).all():
            break
        marker = grown
    out = np.zeros_like(mask)
    out[y0:y1, x0:x1] = marker
    return out


def smooth(mask, r=2):
    """Soften staircase edges from the square morph filters."""
    m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.array(m) > 127


def save(name, part, arr, mask, line=6):
    mask = smooth(mask)
    alpha = arr[..., 3] > 40
    h, w = mask.shape
    out = np.zeros((h, w, 4), np.uint8)
    out[alpha & ~mask] = DIM
    m = Image.fromarray((mask * 255).astype(np.uint8))
    outer = np.array(m.filter(ImageFilter.MaxFilter(line | 1))) > 127
    inner = np.array(m.filter(ImageFilter.MinFilter(3))) > 127
    out[outer & ~inner] = ORANGE
    Image.fromarray(out).save(os.path.join(OUT, f"{name}_{part}.png"), optimize=True)



os.makedirs(OUT, exist_ok=True)
ONLY = set(sys.argv[1:])  # optional: image names to (re)build, e.g. "eye digestive_full"


def want(name):
    return not ONLY or name in ONLY


# ---------- brain_lobes.png (faces RIGHT: green = frontal, blue = parietal, orange = temporal, purple = occipital)
if want("brain_lobes"):
    im, a = load("brain_lobes.png")
    hsv = np.array(im.convert("RGB").convert("HSV")).astype(int)
    H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    A = a[..., 3] > 40
    size = im.size
    lobe_h = {"front": 69, "par": 170, "temp": 29, "occ": 212}
    d = lambda h0: np.minimum(np.abs(H - h0), 256 - np.abs(H - h0))
    cls = np.argmin(np.stack([d(h) for h in lobe_h.values()]), axis=0)
    sat = A & (S > 80)
    cbl_box = poly(size, [(70, 360), (230, 380), (330, 400), (370, 470), (300, 530), (150, 525), (80, 460)])
    stem_box = poly(size, [(330, 420), (410, 430), (380, 520), (320, 568), (260, 568), (290, 500)])
    lobes = {}
    for i, k in enumerate(lobe_h):
        m = sat & (cls == i) & ~cbl_box & ~stem_box
        m = morph(m, close=15, open_=11)
        lobes[k] = fill_holes(m) & A
        save("brain_lobes", k, a, lobes[k])
    cerebrum = morph(lobes["front"] | lobes["par"] | lobes["temp"] | lobes["occ"], close=21) & A
    save("brain_lobes", "cerebrum", a, cerebrum)
    stem = A & stem_box & (np.abs(H - 240) < 20) & (S > 50) & ~cerebrum
    stem = morph(stem, close=11, open_=3)
    cbl = A & cbl_box & (S < 70) & ~cerebrum & ~stem
    cbl = fill_holes(morph(cbl, close=11, open_=7))
    save("brain_lobes", "cbl", a, cbl)
    save("brain_lobes", "stem", a, stem)


# ---------- brain_sagittal.png (faces RIGHT: cerebellum left-bottom, pituitary right-bottom)
if want("brain_sagittal"):
    im, a = load("brain_sagittal.png")
    size = im.size
    R, G, B, AL = [a[..., i] for i in range(4)]
    A = AL > 40
    stemcol = A & (R - G > 10) & (R > 200) & (G > 170) & (B > 175) & (G - B < 6)
    column = poly(size, [(212, 248), (284, 248), (284, 290), (298, 310), (298, 348), (272, 376), (264, 488), (204, 488), (208, 380), (212, 300)])
    allstem = morph(stemcol & column, close=13, open_=5) & A & column
    ys = np.arange(size[1])[:, None]
    for k, (y0, y1) in {"mid": (0, 280), "pons": (280, 358), "med": (358, 472)}.items():  # med ≈ 1.5 × the pons height
        part = allstem & (ys >= y0) & (ys < y1)
        if k == "med":  # rounded lower end, smooth sides
            part = smooth(fill_holes(morph(part, close=9)) & ellipse(size, 238, 400, 44, 76), 4)
        save("brain_sagittal", k, a, part)
    save("brain_sagittal", "stem", a, allstem)
    cbl_box = poly(size, [(55, 270), (215, 250), (225, 440), (60, 445)])
    cbl = A & cbl_box & ~((R > 230) & (G > 228) & (B > 230)) & ~(stemcol & (np.arange(size[0])[None, :] > 205))
    cbl = morph(cbl, close=9, open_=7)
    save("brain_sagittal", "cbl", a, cbl)
    hypo = ellipse(size, 318, 258, 26, 22) & A
    save("brain_sagittal", "hypo", a, hypo)


# ---------- ear.png (sound from the LEFT; canal → eardrum → tympanic cavity (pink) → inner ear (brown))
if want("ear"):
    im, a = load("ear.png")
    size = im.size
    A = a[..., 3] > 40
    regions = {
        "outer": poly(size, [(0, 150), (300, 150), (330, 490), (735, 500), (805, 690), (330, 670), (420, 1083), (0, 1083)]),
        "canal": poly(size, [(330, 492), (735, 500), (800, 688), (330, 668)]),
        "drum": poly(size, [(722, 500), (752, 504), (845, 692), (812, 694)]),
        "middle": poly(size, [(745, 395), (830, 385), (848, 442), (928, 482), (935, 620), (900, 700), (845, 700), (750, 500)]) & ~ellipse(size, 905, 385, 74, 74),  # not into 半規管
        "inner": poly(size, [(840, 330), (960, 300), (1080, 360), (1110, 470), (1100, 600), (1030, 610), (950, 570), (930, 480), (850, 440)]),
        "canals": ellipse(size, 905, 385, 70, 70),
        "cochlea": ellipse(size, 1050, 530, 62, 62),
    }
    regions["outermid"] = morph(regions["outer"] | regions["middle"], close=9)  # 伝音性: outer + middle ear
    regions["all"] = morph(regions["outer"] | regions["middle"] | regions["inner"], close=9)  # 混合性
    for k, m in regions.items():
        save("ear", k, a, m & A, line=7)


# ---------- skin.png (3 layers by colour: epidermis = tan, dermis = blue, subcutis = yellow)
if want("skin"):
    im, a = load("skin.png")
    hsv = np.array(im.convert("RGB").convert("HSV")).astype(int)
    H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    A = a[..., 3] > 40
    size = im.size
    blue = A & (H > 118) & (H < 165) & (S > 25)
    tan = A & (H > 12) & (H < 33) & (S > 40) & (S < 160) & (V > 200)
    top = poly(size, [(140, 180), (300, 185), (700, 115), (1282, 190), (1282, 340), (1220, 370), (1150, 340), (1000, 430), (700, 380), (300, 310), (140, 310)])
    derm_box = poly(size, [(130, 260), (1282, 260), (1282, 835), (830, 995), (140, 740)])
    sub_box = poly(size, [(0, 700), (140, 700), (830, 965), (1282, 785), (1282, 1248), (0, 1248)])
    epi = morph(tan & top, close=31, open_=7) & A
    derm = fill_holes(morph(blue & derm_box, close=61, open_=9)) & A & derm_box & ~epi
    sub = morph(A & sub_box & ~derm & ~epi, close=9, open_=15)
    save("skin", "epi", a, epi, line=8)
    save("skin", "derm", a, derm, line=8)
    save("skin", "sub", a, sub, line=8)


# ---------- eye.png (faces LEFT: cornea left, lens, vitreous, retina = thin orange-red band, optic nerve right)
if want("eye"):
    im, a = load("eye.png")
    size = im.size
    R, G, B, AL = [a[..., i] for i in range(4)]
    A = AL > 40
    xs = np.arange(size[0])[None, :]
    near = lambda c, tol=14: (np.abs(R - c[0]) < tol) & (np.abs(G - c[1]) < tol) & (np.abs(B - c[2]) < tol)
    lens = morph(A & poly(size, [(50, 125), (115, 125), (115, 255), (50, 255)]) & (R > 235) & (G > 220) & (B > 215), close=7, open_=5)
    save("eye", "lens", a, fill_holes(lens), line=5)
    cil = A & near((164, 33, 73), 30) & (ellipse(size, 80, 96, 26, 22) | ellipse(size, 80, 284, 26, 22))
    save("eye", "ciliary", a, morph(cil, close=5), line=5)
    iris = A & poly(size, [(25, 95), (85, 95), (85, 285), (25, 285)]) & (B > R + 40)
    save("eye", "iris", a, fill_holes(morph(iris, close=9, open_=3)), line=5)
    red = A & near((236, 121, 95), 22)
    save("eye", "retina", a, morph(red & (xs < 392), close=5), line=5)
    save("eye", "nerve", a, morph(red & (xs >= 392), close=7), line=5)
    print("ok")


# ---------- digestive_full.png (front view, body right = image left; liver dark purple, gallbladder green,
if want("digestive_full"):
    # stomach/duodenum/small intestine pink, pancreas yellow, large intestine peach, spleen purple far right)
    im, a = load("digestive_full.png")
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    A = a[..., 3] > 40
    size = im.size
    pink = A & (R >= 180) & (R - G >= 15) & (B - G >= 2) & (G >= 120)  # G ≥ 120 keeps the red aorta out
    peach = A & (R >= 235) & (G - B >= -2) & (G - B < 28) & (R - G >= 10)
    dark = A & (R < 200) & (R - G >= 30) & (R - G < 100) & (R > 60) & (B - G >= 0)  # R − G < 100: not the aorta
    green = A & (G > R + 30) & (G > B + 60)
    yellow = A & (R >= 235) & (G >= 200) & (G - B >= 30)
    P = lambda pts: poly(size, pts)
    FH = lambda m, c=9, o=7: fill_holes(keep_big(morph(m, close=c, open_=o)))
    # pylorus = the narrowing at x ≈ 362–380 (stomach to the right, duodenal C around the pancreas head to the left)
    dig = {
        "liver": FH(dark & P([(0, 1650), (800, 1650), (800, 2000), (560, 2050), (330, 2350), (0, 2350)])),
        "gall": FH(green, 7, 5),
        "pancreas": FH(yellow & P([(250, 2250), (560, 2250), (560, 2560), (250, 2560)])) | FH(yellow & P([(780, 2150), (900, 2150), (900, 2280), (780, 2280)]), 9, 5),
        "large": FH(peach & P([(0, 2400), (620, 2400), (620, 2270), (960, 2270), (960, 3608), (0, 3608)]), 11, 9),
        "small": FH(pink & P([(150, 2560), (800, 2560), (800, 3220), (150, 3220)]), 11, 9),
        "stomach": morph(FH(pink & P([(500, 1850), (900, 1850), (900, 2440), (560, 2440), (380, 2345), (362, 2215), (520, 2050)])), open_=19),
        "duodenum": FH(pink & P([(150, 2180), (362, 2215), (380, 2345), (330, 2345), (330, 2540), (150, 2540)])),  # the C only
    }
    # combined highlights used together in video 42 (name = parts joined in the order gall, duodenum, liver, …)
    dig["duodenum_small"] = dig["duodenum"] | dig["small"]
    dig["gall_liver"] = dig["gall"] | dig["liver"]
    dig["gall_duodenum_liver"] = dig["gall"] | dig["duodenum"] | dig["liver"]
    for k, m in dig.items():
        save("digestive_full", k, a, m, line=9)

# ---------- head_sagittal.png (faces LEFT; oral cavity + tongue (pale), pharynx tube x ≈ 283–337, ring at y ≈ 577 =
# start of the esophagus; image ends at y ≈ 653 — trachea/epiglottis/neck below are drawn in the video)
if want("head_sagittal"):
    im, a = load("head_sagittal.png")
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    A = a[..., 3] > 40
    size = im.size
    P = lambda pts: poly(size, pts)
    light = R + G + B > 360
    pale = A & (R >= 236) & (G >= 212) & (np.abs(G - B) <= 8)
    tongue = fill_holes(morph(pale & P([(72, 445), (300, 445), (300, 600), (72, 600)]), close=9, open_=9))
    lips = A & light & ellipse(size, 78, 520, 50, 66)
    mouth = fill_holes(morph(tongue | lips, close=25, open_=9))
    phar = fill_holes(morph(A & light & ~pale & P([(284, 318), (346, 318), (346, 576), (270, 576), (272, 505), (244, 462), (262, 450), (286, 452)]), close=7, open_=5))
    eso = fill_holes(morph(A & light & P([(266, 579), (346, 579), (346, 660), (266, 660)]), close=5))
    for k, m in {"tongue": tongue, "mouth": mouth | tongue, "pharynx": phar, "esophagus": eso, "pharesoph": phar | eso, "none": np.zeros_like(A)}.items():
        save("head_sagittal", k, a, m, line=7)

# ---------- urinary_tract.png (front view; body right = image left: outer kidney (maroon) on the left, kidney section
# on the right, ureters light orange, bladder section (pink) at the bottom, short urethra below y ≈ 1490)
if want("urinary_tract"):
    im, a = load("urinary_tract.png")
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    A = a[..., 3] > 40
    size = im.size
    P = lambda pts: poly(size, pts)
    ur = A & (R > 240) & (G >= 180) & (G <= 215) & (B >= 95) & (B <= 145)
    kid_box = P([(0, 0), (960, 0), (960, 470), (700, 470), (690, 445), (640, 445), (640, 300), (360, 300), (340, 490), (0, 490)])
    kidney = fill_holes(morph(A & kid_box & ~(ur & P([(255, 230), (360, 230), (360, 490), (255, 490)])), close=7, open_=5))
    ureter = fill_holes(morph(ur & ~kidney & P([(250, 200), (720, 200), (720, 1215), (250, 1215)]), close=19, open_=3)) & ~kidney
    urethra = fill_holes(morph(A & P([(420, 1492), (540, 1492), (540, 1637), (420, 1637)]), close=5))
    stubs = ellipse(size, 318, 1172, 20, 42) | ellipse(size, 645, 1172, 20, 42)  # ureter ends above the dome
    bladder = fill_holes(morph(A & ~ur & ~ureter & ~stubs & P([(250, 1105), (720, 1105), (720, 1492), (250, 1492)]), close=7, open_=7))
    for k, m in {"kidney": kidney, "ureter": ureter, "bladder": bladder, "urethra": urethra}.items():
        save("urinary_tract", k, a, m, line=9)
