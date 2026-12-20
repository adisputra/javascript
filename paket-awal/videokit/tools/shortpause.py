"""Pendekkan jeda diam yang terlalu panjang (model 3.1 sering memberi jeda > 0,7 dtk).
Pemakaian: python3 shortpause.py <in.wav> <out.wav> [MAXP=1.0] [KEEP=0.75]
  Jeda > MAXP dtk dipotong menjadi KEEP dtk (bagian tengah dibuang, sambungan crossfade 10 ms).
  Untuk keluaran gemini-3.1-flash-tts-preview: MAXP 0.7 KEEP 0.55. Keluaran 2.5 biasanya tidak perlu (cukup cek).
Mencetak total yang dibuang. Jalankan SEBELUM align.py / walign.py."""
import sys, wave
import numpy as np

src, dst = sys.argv[1:3]
MAXP = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
KEEP = float(sys.argv[4]) if len(sys.argv) > 4 else 0.75
w = wave.open(src); R = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
hop = int(R * 0.01); n = len(x) // hop
db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-9) / 32768)
ref = np.percentile(db[db > -80], 90)
quiet = db < ref - 35
runs, i = [], 0
while i < n:
    if quiet[i]:
        j = i
        while j < n and quiet[j]:
            j += 1
        if i > 0 and j < n and (j - i) * 0.01 > MAXP:
            runs.append((i * hop, j * hop))
        i = j
    else:
        i += 1
out, prev, removed = [], 0, 0.0
half = int(KEEP / 2 * R)
for a, b in runs:
    # both cut points lie inside the silence, so a plain join is click-free
    cut_a, cut_b = a + half, b - half
    out.append(x[prev:cut_a]); removed += (cut_b - cut_a) / R; prev = cut_b
out.append(x[prev:])
y = np.concatenate(out)
with wave.open(dst, "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(R); o.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
print(f"{src}: removed {removed:.2f}s -> {len(y) / R:.2f}s ({len(runs)} jeda)")
