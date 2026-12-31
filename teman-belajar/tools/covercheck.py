"""Cek teks sampul dan teks kartu yang mepet/terpotong.

Pakai:
  python3 tools/covercheck.py cover sampul.png [x_max]
      Sampul (frame 0, skala 1): teks gelap/oranye di y 300-1350 harus di dalam x 60..x_max (bawaan 948,
      zona UI TikTok kanan). Teks yang terpotong di tepi layar juga tertangkap (piksel teks di x < 60 / x > x_max).
  python3 tools/covercheck.py cards still.png [jarak_min]
      Frame isi (skala 1): untuk setiap kartu bergaris oranye, teks gelap tidak boleh lebih dekat dari
      jarak_min px (bawaan 16) ke garis tepi kanan kartu, dan teks (gelap / oranye tua) tidak boleh lebih dekat
      dari 10 px ke garis bawah kartu/ubin yang bergaris oranye.
  python3 tools/covercheck.py answer still.png [y_max]
      Frame kartu jawaban kuis (skala 1): kotak gelap alasan jawaban harus berakhir di y <= y_max (bawaan 1570),
      dan teks pilihan tidak boleh masuk area centang hijau (teks < 14 px di kiri lingkaran centang = tertutup).
  python3 tools/covercheck.py romaji src/unitNN/vNN.tsx
      Teks layar di berkas video (string & teks JSX, di luar terms/spelling/merge/keep/cue) tidak boleh memuat
      romaji Jepang: kata dari `terms` (kecuali singkatan huruf besar seperti ICF), nama "-san", kaigo, dll.
  python3 tools/covercheck.py note still.png [y_max]
      Frame isi yang memakai catatan kecil di bawah (mis. 学習用 di y 1290): garis bawah kartu terbawah (juga
      kartu redup) harus berakhir di y <= y_max (bawaan 1275) dan di atas furigana catatan.
  python3 tools/covercheck.py subgap still.png [jarak_min]
      Frame isi dengan subtitle (skala 1): garis bawah kartu terbawah (oranye/merah, juga kartu redup) harus
      berjarak >= jarak_min px (bawaan 16) dari tepi atas kotak subtitle gelap.
Keluar dengan kode 1 bila ada yang LEWAT."""
import sys

import numpy as np
from PIL import Image


def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(int)


def text_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    dark = (r < 90) & (g < 80) & (b < 80)  # INK / teks gelap
    orange = (abs(r - 232) < 30) & (abs(g - 89) < 40) & (b < 80)
    deep = (abs(r - 194) < 25) & (abs(g - 65) < 30) & (b < 60)
    return dark | orange | deep


def cover(path, xmax):
    a = load(path)
    band = a[300:1350]
    m = text_mask(band)
    cols = np.where(m.sum(0) > 3)[0]
    if not len(cols):
        print("tidak ada teks terdeteksi: CEK MANUAL")
        return 1
    lo, hi = int(cols.min()), int(cols.max())
    ok = lo >= 60 and hi <= xmax
    print(f"teks sampul x={lo}..{hi} (batas 60..{xmax}):", "OK" if ok else "LEWAT")
    return 0 if ok else 1


def cards(path, gap):
    a = load(path)
    h, w, _ = a.shape
    a = a[:1350]  # content area only (subtitle highlight boxes below are not cards)
    h = a.shape[0]
    o = (abs(a[..., 0] - 232) < 30) & (abs(a[..., 1] - 89) < 40) & (a[..., 2] < 80)
    dark = (a[..., 0] < 90) & (a[..., 1] < 80) & (a[..., 2] < 80)
    bad = 0
    seen = []
    # vertical orange border segments: columns in the right half with a long orange run
    for x in range(w // 2, w - 2):
        col = o[:, x]
        if col.sum() < 60:
            continue
        ys = np.where(col)[0]
        # split into runs
        runs = np.split(ys, np.where(np.diff(ys) > 3)[0] + 1)
        for run in runs:
            if len(run) < 60:
                continue
            y0, y1 = int(run[0]), int(run[-1])
            if o[y0:y1, x + 1 : x + 3].mean() > 0.5:
                continue  # not the outer edge of the border yet
            inner = dark[y0:y1, max(0, x - gap - 6) : x - 6]
            if inner.sum() > 8 and not any(abs(x - sx) < 6 and abs(y0 - sy) < 10 for sx, sy in seen):
                seen.append((x, y0))
                print(f"kartu tepi kanan x={x} y={y0}-{y1}: teks dalam {gap} px dari garis: LEWAT")
                bad += 1
    # bottom borders: long horizontal orange runs with no orange just below
    deep = (abs(a[..., 0] - 194) < 25) & (abs(a[..., 1] - 65) < 30) & (a[..., 2] < 60)
    textm = dark | deep
    bseen = []
    for y in range(400, h - 4):
        row = o[y]
        if row.sum() < 120:
            continue
        xs = np.where(row)[0]
        runs = np.split(xs, np.where(np.diff(xs) > 2)[0] + 1)
        for run in runs:
            if len(run) < 120:
                continue
            x0, x1 = int(run[0]) + 30, int(run[-1]) - 30
            if o[y + 2 : y + 4, x0:x1].mean() > 0.3:
                continue  # not the lowest line of the border
            if o[y - 10 : y - 8, x0:x1].mean() > 0.5:
                continue  # thick solid bar (e.g. the line under the logo), not a card border
            band = textm[y - 16 : y - 6, x0:x1]  # border is ~6 px thick; 10 px clear space above it
            if band.sum() > 6 and not any(abs(y - sy) < 8 and abs(x0 - sx) < 40 for sx, sy in bseen):
                bseen.append((x0, y))
                print(f"kartu/ubin garis bawah y={y} x={x0 - 30}-{x1 + 30}: teks < 10 px dari garis: LEWAT")
                bad += 1
    if not bad:
        print(f"kartu: tidak ada teks yang menyentuh tepi kanan (jarak min {gap} px) atau garis bawah (10 px): OK")
    return 1 if bad else 0


def answer(path, ymax):
    a = load(path)
    box = (a[..., 0] < 80) & (a[..., 1] < 70) & (a[..., 2] < 65)
    rows = np.where(box[1100:].sum(1) > 250)[0]
    if not len(rows):
        print("kotak jawaban tidak terdeteksi: CEK MANUAL")
        return 1
    y = int(rows.max()) + 1100
    ok = y <= ymax
    print(f"kotak jawaban berakhir di y={y} (batas {ymax}):", "OK" if ok else "LEWAT")
    # green check circle at the top right of the correct option: rows with a short green run (borders are long)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = (g > r + 40) & (g > b + 15) & (g > 90)
    X0, X1 = 740, 1000
    cy, cx = [], []
    for yy in range(500, 1500):
        xs = np.where(green[yy, X0:X1])[0]
        if not len(xs):
            continue
        for rn in np.split(xs, np.where(np.diff(xs) > 2)[0] + 1):
            if 30 <= len(rn) <= 100:
                cy.append(yy)
                cx.append(int(rn[0]) + X0)
    if len(cy) < 25:
        print("centang hijau tidak terdeteksi: CEK MANUAL")
        return 1
    y0, y1, xmin = min(cy), max(cy), min(cx)
    tm = text_mask(a)
    hit = tm[y0 : y1 + 1, xmin - 14 : xmin].sum()
    ok2 = hit <= 3
    print(f"centang hijau x>={xmin} y={y0}-{y1}: teks pilihan di dekat/terselip di bawah centang ({hit} px):", "OK" if ok2 else "LEWAT")
    return 0 if ok and ok2 else 1


def romaji(path):
    import re

    src = open(path, encoding="utf-8").read()
    m = re.search(r"terms:\s*\[([^\]]*)\]", src)
    terms = re.findall(r'"([^"]+)"', m.group(1)) if m else []
    words = {t.lower() for t in terms if not t.isupper()}
    words |= {"kaigo", "fukushi", "fukushishi"}
    words = {w for w in words if not w.endswith("-san")}
    skip = ("terms:", "spelling:", "merge:", "keep:", "cue:", "hookCue:", "askCue:", "bEnd:", "ctaCue:", "closing:", "dir:", "import ", "spec: {")
    bad = []
    for n, line in enumerate(src.split("\n"), 1):
        t = line.strip()
        if t.startswith(("//", "{/*", "[/", '["')) or any(k in line for k in skip):
            continue
        t = re.sub(r"cue\([^)]*\)", "", line)
        t = re.sub(r'(?:[!=]==?|\?)\s*"[^"]*"', "", t)  # code comparisons / ternary values, not screen text
        t = re.sub(r"\[[^|\]]+\|[^\]]+\]", "", t)  # furigana markup
        chunks = re.findall(r'"([^"]*)"', t) + re.findall(r"`([^`]*)`", t) + re.findall(r">([^<>{}]+)<", t)
        for c in chunks:
            for w in re.findall(r"[A-Za-z][A-Za-z-]*", c):
                lw = w.lower()
                if lw in words or re.fullmatch(r"[A-Z][a-z]+-san", w):
                    bad.append((n, w, c.strip()[:60]))
    for n, w, c in bad:
        print(f"baris {n}: romaji '{w}' di teks layar: \"{c}\": LEWAT")
    if not bad:
        print(f"romaji di teks layar ({len(words)} istilah dicek): OK")
    return 1 if bad else 0


def note(path, ymax):
    a = load(path)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # orange-ish at any opacity >= ~0.25 (dimmed card borders included); page/card cream has r-b ~ 25
    oish = ((r - b) > 55) & ((r - g) > 25)
    textm = text_mask(a)
    nrows = [y for y in range(1262, 1345) if textm[y, 60:1000].sum() > 4]
    if not nrows:
        print("catatan bawah tidak terdeteksi (tidak ada teks di y 1262-1345): CEK MANUAL")
        return 1
    ntop = nrows[0]
    low = None
    for y in range(1000, 1345):
        xs = np.where(oish[y, 40:1040])[0]
        if len(xs) < 200:
            continue
        runs = np.split(xs, np.where(np.diff(xs) > 3)[0] + 1)
        if max(len(rn) for rn in runs) >= 200:
            low = y
    if low is None:
        print(f"catatan bawah y={ntop}: tidak ada garis kartu di y 1000-1345: OK")
        return 0
    ok = low <= ymax and low < ntop - 4
    print(f"garis kartu terbawah y={low}, catatan mulai y={ntop} (batas kartu {ymax}):", "OK" if ok else "LEWAT")
    return 0 if ok else 1



def longest_run(row):
    best = cur = 0
    for v in row:
        cur = cur + 1 if v else 0
        best = max(best, cur)
    return best


def subgap(path, gap):
    a = load(path)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sub = (abs(r - 68) < 14) & (abs(g - 56) < 14) & (abs(b - 48) < 14)
    top = None
    for y in range(1250, 1750):
        if sub[y, 60:1020].sum() > 250:
            top = y
            break
    if top is None:
        print("kotak subtitle tidak terdeteksi: CEK MANUAL")
        return 1
    line = (((r - b) > 55) & ((r - g) > 25)) | ((r > 150) & (g < 110) & (b < 110))
    low = None
    for y in range(top - 1, 300, -1):
        if longest_run(line[y, 60:1020]) >= 120:
            low = y
            break
    if low is None:
        print(f"kotak subtitle y={top}, tidak ada kartu di atasnya: OK")
        return 0
    d = top - low - 1
    ok = d >= gap
    print(f"kartu terbawah y={low}, subtitle y={top}: jarak {d} px (min {gap}): {'OK' if ok else 'LEWAT'}")
    return 0 if ok else 1

if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "cover":
        sys.exit(cover(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 948))
    if mode == "cards":
        sys.exit(cards(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 16))
    if mode == "answer":
        sys.exit(answer(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1570))
    if mode == "romaji":
        sys.exit(romaji(sys.argv[2]))
    if mode == "subgap":
        sys.exit(subgap(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 16))
    if mode == "note":
        sys.exit(note(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1275))
    print(__doc__)
    sys.exit(2)
