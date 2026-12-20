"""Potong satu rekaman dialog (beberapa kalimat dalam satu request TTS, dipisah baris kosong) menjadi file per kalimat.
Pemakaian:
  python3 split.py <in.wav> <N> <prefix>                 # otomatis: segmen suara dipisah jeda >= 0,36 dtk, harus tepat N
  python3 split.py <in.wav> <N> <prefix> 0.26-2.94,5.14-6.24,...   # manual (detik), bila otomatis memberi jumlah lain
Hasil: <prefix>1.wav ... <prefix>N.wav (pad 0,08 dtk sebelum, 0,12 dtk sesudah). Bila jumlah salah, daftar segmen dicetak:
gabungkan sendiri (mis. "田中さん、" dan sisanya terpisah jeda) lalu pakai mode manual."""
import sys, wave
import numpy as np

f, n, pre = sys.argv[1], int(sys.argv[2]), sys.argv[3]
w = wave.open(f); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16)
if len(sys.argv) > 4:
    segs = [tuple(float(v) for v in p.split("-")) for p in sys.argv[4].split(",")]
else:
    fr = int(0.02 * sr)
    e = np.array([np.abs(x[i:i + fr]).max() for i in range(0, len(x) - fr, fr)])
    on = e > 600
    segs, i, N = [], 0, len(on)
    while i < N:
        if on[i]:
            j = i
            while j < N:
                if on[j]:
                    j += 1; continue
                k = j
                while k < N and not on[k]:
                    k += 1
                if k - j >= 18 or k == N:
                    break
                j = k
            segs.append((round(i * 0.02, 2), round(j * 0.02, 2))); i = j
        else:
            i += 1
print(segs)
if len(segs) != n:
    sys.exit(f"jumlah segmen {len(segs)} != {n}; pakai mode manual")
for k, (a, b) in enumerate(segs):
    y = x[max(0, int((a - 0.08) * sr)): int((b + 0.12) * sr)]
    o = wave.open(f"{pre}{k + 1}.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
