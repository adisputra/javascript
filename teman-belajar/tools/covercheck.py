"""Cek teks sampul dan teks kartu yang mepet/terpotong.

Pakai:
  python3 tools/covercheck.py cover sampul.png [x_max]
      Sampul (frame 0, skala 1): teks gelap/oranye di y 300-1350 harus di dalam x 60..x_max (bawaan 948,
      zona UI TikTok kanan). Teks yang terpotong di tepi layar juga tertangkap (piksel teks di x < 60 / x > x_max).
  python3 tools/covercheck.py cards still.png [jarak_min]
      Frame isi (skala 1): untuk setiap kartu bergaris oranye, teks gelap tidak boleh lebih dekat dari
      jarak_min px (bawaan 16) ke garis tepi kanan kartu.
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
    if not bad:
        print(f"kartu: tidak ada teks yang menyentuh tepi kanan (jarak min {gap} px): OK")
    return 1 if bad else 0


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "cover":
        sys.exit(cover(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 948))
    if mode == "cards":
        sys.exit(cards(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 16))
    print(__doc__)
    sys.exit(2)
