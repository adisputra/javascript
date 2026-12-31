"""Cari warna merah muda / pink di video (aturan merek: oranye saja, tanpa pink; merah tipis karena opacity = pink).
Pemakaian: python3 tools/pinkscan.py <video.mp4> [fps=10]
Setiap frame (diperkecil ke 270x480) dihitung pikselnya yang:
  - magenta/pink: hue 290-345 derajat, saturasi > 0,20, value > 0,45, atau
  - merah muda pucat: hue 345-360 / 0-12, saturasi 0,12-0,62, value > 0,70 (merah atau oranye-merah yang dipudarkan).
Frame ditandai bila > 60 piksel. Keluaran: daftar detik yang ditandai, lalu "frames N flagged M".
Merah redup pada elemen datar (kartu/ikon merah yang diredupkan, merah transparan saat transisi): piksel pink yang
seluruh tetangga 3x3-nya juga pink (erosi; tepi anti-alias teks merah yang tipis hilang) dan tidak berjarak <= 2 px
dari merah jenuh (merah menyala untuk tanda bahaya selalu punya inti jenuh; merah redup tidak). Frame dengan > 20 piksel
datar dicetak "DATAR t=... N px" dan diringkas "datar flagged K" (harus 0)."""
import subprocess, sys
import numpy as np

src = sys.argv[1]
fps = float(sys.argv[2]) if len(sys.argv) > 2 else 10
W, H = 270, 480
p = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-vf", f"fps={fps},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
n = flagged = flat_flagged = 0
sz = W * H * 3
while True:
    buf = p.stdout.read(sz)
    if len(buf) < sz:
        break
    a = np.frombuffer(buf, np.uint8).reshape(-1, 3).astype(np.float32) / 255
    mx, mn = a.max(1), a.min(1); d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    r, g, b = a[:, 0], a[:, 1], a[:, 2]
    h = np.zeros_like(mx)
    m = d > 1e-6
    rm = m & (mx == r); gm = m & (mx == g) & ~rm; bm = m & ~rm & ~gm
    h[rm] = (60 * ((g[rm] - b[rm]) / d[rm])) % 360
    h[gm] = 60 * ((b[gm] - r[gm]) / d[gm]) + 120
    h[bm] = 60 * ((r[bm] - g[bm]) / d[bm]) + 240
    magenta = (h >= 290) & (h <= 345) & (s > 0.20) & (mx > 0.45)
    pale = ((h > 345) | (h <= 12)) & (s > 0.12) & (s < 0.62) & (mx > 0.70)
    pm = (magenta | pale).reshape(H, W)
    e = pm[1:-1, 1:-1].copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            e &= pm[1 + dy:H - 1 + dy, 1 + dx:W - 1 + dx]
    # lit red (allowed for danger) always has a saturated red core: ignore pale pixels within 2 px of one
    sat = (((h > 345) | (h <= 12)) & (s >= 0.62) & (mx > 0.45)).reshape(H, W)
    near = sat.copy()
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            near |= np.roll(np.roll(sat, dy, 0), dx, 1)
    e &= ~near[1:-1, 1:-1]
    cf = int(e.sum())
    if cf > 20:
        flat_flagged += 1
        print(f"DATAR t={n / fps:7.1f}s  {cf} px")
    c = int(pm.sum())
    if c > 60:
        flagged += 1
        print(f"t={n / fps:7.1f}s  {c} px")
    n += 1
print("frames", n, "flagged", flagged)
print("datar flagged", flat_flagged)
