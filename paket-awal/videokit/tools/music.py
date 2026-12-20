"""Musik latar ringan buatan sendiri (bebas hak cipta) -> music.wav untuk public/vNN/ dan public/hNN/.
Pemakaian: python3 music.py <out.wav> [detik=200] [seed=1]
Isi: pad akor lembut (Cmaj7 - Am7 - Fmaj7 - G6, 8 dtk per akor, sinus + sedikit detune, attack/release pelan) dan
arpeggio piano-sinus pelan; 48 kHz stereo, puncak -6 dBFS. Remotion memutarnya dengan volume 0,2 (fade 0,5 dtk masuk,
3 dtk keluar), jadi tetap jauh di bawah narasi.
Catatan: music.wav lama (v33-v64, Hari 02-06) berasal dari zip VideoKit di Drive dan tidak di-commit. File ini pengganti
bila zip tidak tersedia. Musik final tetap ditambahkan Kang Adis di CapCut/TikTok bila diinginkan."""
import sys, wave
import numpy as np

out = sys.argv[1]
dur = float(sys.argv[2]) if len(sys.argv) > 2 else 200.0
rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 1)
R = 48000
n = int(dur * R)
t = np.arange(n) / R
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
CHORDS = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 52, 59]]  # Cmaj7 Am7 Fmaj7 G6
BAR = 8.0
L = np.zeros(n); Rr = np.zeros(n)
# pad
for k in range(int(np.ceil(dur / BAR))):
    ch = CHORDS[k % 4]
    a, b = int(k * BAR * R), min(n, int((k + 1) * BAR * R + 1.5 * R))
    tt = np.arange(b - a) / R
    env = np.minimum(1, tt / 2.0) * np.clip((BAR + 1.5 - tt) / 1.5, 0, 1)
    for i, m in enumerate(ch):
        f = mtof(m + 12)
        v = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.003 * tt + i)) * env * 0.10
        pan = 0.3 + 0.4 * (i / 3)
        L[a:b] += v * (1 - pan); Rr[a:b] += v * pan
# soft arpeggio: one note every 0.5 s
step = 0.5
for k in range(int(dur / step)):
    ch = CHORDS[int(k * step / BAR) % 4]
    m = ch[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]] + 24
    if rng.random() < 0.25:
        continue
    a = int(k * step * R); b = min(n, a + int(1.6 * R))
    tt = np.arange(b - a) / R
    f = mtof(m)
    v = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt / 0.45) * np.minimum(1, tt / 0.01) * 0.07
    pan = rng.uniform(0.35, 0.65)
    L[a:b] += v * (1 - pan); Rr[a:b] += v * pan
# fade in/out, normalise to -6 dBFS
fade = np.minimum(1, t / 2.0) * np.minimum(1, (dur - t) / 4.0)
st = np.stack([L * fade, Rr * fade], 1)
st *= 10 ** (-6 / 20) / np.abs(st).max()
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, f"{dur:.0f}s")
