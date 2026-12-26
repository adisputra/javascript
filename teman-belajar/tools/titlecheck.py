"""Cek lebar kartu judul: garis tepi oranye kartu judul tidak boleh lewat x 948 (atau terpotong di tepi layar).
Pakai: python3 tools/titlecheck.py still.png [x_max]   (still frame kartu judul, skala 1)"""
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(int)
xmax = int(sys.argv[2]) if len(sys.argv) > 2 else 948
band = a[350:1350]
o = (abs(band[..., 0] - 232) < 30) & (abs(band[..., 1] - 89) < 40) & (band[..., 2] < 80)
cols = np.where(o.sum(0) > 40)[0]  # vertical orange border lines
r = int(cols.max()) if len(cols) else -1
print(f"tepi kanan oranye x={r} (batas {xmax}):", "OK" if 0 <= r <= xmax else "LEWAT")
sys.exit(0 if 0 <= r <= xmax else 1)
