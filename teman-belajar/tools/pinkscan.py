"""Cari warna merah muda / pink di video (aturan merek: oranye saja, tanpa pink; merah tipis karena opacity = pink).
Pemakaian: python3 tools/pinkscan.py <video.mp4> [fps=10]
Setiap frame (diperkecil ke 270x480) dihitung pikselnya yang:
  - magenta/pink: hue 290-345 derajat, saturasi > 0,20, value > 0,45, atau
  - merah muda pucat: hue 345-360 / 0-12, saturasi 0,12-0,62, value > 0,70 (merah atau oranye-merah yang dipudarkan).
Frame ditandai bila > 60 piksel. Keluaran: daftar detik yang ditandai, lalu "frames N flagged M"."""
import subprocess, sys
import numpy as np

src = sys.argv[1]
fps = float(sys.argv[2]) if len(sys.argv) > 2 else 10
W, H = 270, 480
p = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-vf", f"fps={fps},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
n = flagged = 0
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
    c = int((magenta | pale).sum())
    if c > 60:
        flagged += 1
        print(f"t={n / fps:7.1f}s  {c} px")
    n += 1
print("frames", n, "flagged", flagged)
