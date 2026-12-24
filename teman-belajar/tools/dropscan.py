"""Cari frame rusak (blok gambar hilang sesaat): frame berbeda jauh dari tetangganya,
padahal frame sebelum dan sesudahnya hampir sama. Pakai: python3 tools/dropscan.py video.mp4"""
import subprocess, sys
import numpy as np
W, H = 108, 192
FPS = 30
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H}:flags=area',
                      '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
a = np.frombuffer(p.stdout.read(), np.uint8).reshape(-1, H, W)[:, :136].astype(np.int16)
hit = {}
for g in range(1, 6):
    for i in range(1, len(a) - g):
        A, B, C = a[i - 1], a[i], a[i + g]
        ab = (abs(B - A) > 20) & (abs(B - C) > 20)
        n = int(ab.sum())
        if n > 30 and int((abs(A - C) > 10).sum()) < n * 0.25:
            y, x = np.where(ab)
            hit.setdefault(i, (g, n, y.min() * 10, y.max() * 10, x.min() * 10, x.max() * 10))
print(f'{sys.argv[1].split("/")[-1]}: {len(a)} frame, {len(hit)} dicurigai')
for i, h in sorted(hit.items()):
    print(f'  {i / FPS:7.2f} dtk  g={h[0]} n={h[1]} y={h[2]}-{h[3]} x={h[4]}-{h[5]}')
