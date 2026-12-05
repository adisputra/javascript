"""Buat overlay sorotan untuk ilustrasi Servier di public/organ/ (gambar asli tidak diubah).

Tiap overlay = PNG seukuran gambar asli: bagian LAIN diredupkan (krem semi-transparan) dan bagian yang
disorot diberi garis tepi oranye #E8590C. Di video, overlay ditumpuk di atas gambar asli.
Jalankan: python3 tools/organ_hl.py   (hasil: public/organ/hl/<gambar>_<bagian>.png)
"""
import os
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


def save(name, part, arr, mask, line=6):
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

# ---------- brain_lobes.png (faces RIGHT: green = frontal, blue = parietal, orange = temporal, purple = occipital)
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
im, a = load("brain_sagittal.png")
size = im.size
R, G, B, AL = [a[..., i] for i in range(4)]
A = AL > 40
stemcol = A & (R - G > 10) & (R > 200) & (G > 170) & (B > 175) & (G - B < 6)
column = poly(size, [(212, 248), (284, 248), (284, 290), (298, 310), (298, 348), (272, 376), (264, 488), (204, 488), (208, 380), (212, 300)])
allstem = morph(stemcol & column, close=13, open_=5) & A & column
ys = np.arange(size[1])[:, None]
for k, (y0, y1) in {"mid": (0, 280), "pons": (280, 358), "med": (358, 9999)}.items():
    save("brain_sagittal", k, a, allstem & (ys >= y0) & (ys < y1))
save("brain_sagittal", "stem", a, allstem)
cbl_box = poly(size, [(55, 270), (215, 250), (225, 440), (60, 445)])
cbl = A & cbl_box & ~((R > 230) & (G > 228) & (B > 230)) & ~(stemcol & (np.arange(size[0])[None, :] > 205))
cbl = morph(cbl, close=9, open_=7)
save("brain_sagittal", "cbl", a, cbl)
hypo = ellipse(size, 318, 258, 26, 22) & A
save("brain_sagittal", "hypo", a, hypo)

# ---------- ear.png (sound from the LEFT; canal → eardrum → tympanic cavity (pink) → inner ear (brown))
im, a = load("ear.png")
size = im.size
A = a[..., 3] > 40
regions = {
    "outer": poly(size, [(0, 150), (300, 150), (330, 490), (735, 500), (805, 690), (330, 670), (420, 1083), (0, 1083)]),
    "canal": poly(size, [(330, 492), (735, 500), (800, 688), (330, 668)]),
    "drum": poly(size, [(722, 500), (752, 504), (845, 692), (812, 694)]),
    "middle": poly(size, [(745, 395), (830, 385), (860, 420), (950, 490), (935, 620), (900, 700), (845, 700), (750, 500)]),
    "inner": poly(size, [(840, 330), (960, 300), (1080, 360), (1110, 470), (1100, 600), (1030, 610), (950, 570), (930, 480), (850, 440)]),
    "canals": ellipse(size, 905, 385, 70, 70),
    "cochlea": ellipse(size, 1050, 530, 62, 62),
}
for k, m in regions.items():
    save("ear", k, a, m & A, line=7)

# ---------- skin.png (3 layers by colour: epidermis = tan, dermis = blue, subcutis = yellow)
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
print("ok")
