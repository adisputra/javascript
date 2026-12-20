"""Ganti potongan kata yang salah ucap dengan potongan dari rekaman perbaikan (satu request TTS berisi semua kalimat
yang perlu diperbaiki, beberapa varian ejaan sekaligus; pilih varian terbaik dengan whisper).
Pemakaian: python3 patch.py <src.wav> <dst.wav> A B fix.wav C D [A B fix.wav C D ...]
  src[A:B] (detik) diganti fix[C:D]. A/B sebaiknya titik tengah jeda diam di sekitar kalimat yang salah;
  C/D = batas kata/kalimat di fix ±0,28 dtk (C dipotong ke >= 0). Level fix disamakan dengan src (RMS ucapan),
  sambungan crossfade 15 ms. Setelah patch, jalankan ulang align/walign pada dst.wav."""
import sys, wave
import numpy as np


def load(p):
    w = wave.open(p); R = w.getframerate()
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768, R


def lvl(a):
    e = a[np.abs(a) > 0.003]
    return 20 * np.log10(np.sqrt(np.mean(e ** 2)) + 1e-9) if len(e) else -90.0


def patch(src, dst, items):
    x, R = load(src)
    target = lvl(x)
    pieces, prev = [], 0
    for a, b, f, c, d in sorted(items, key=lambda z: z[0]):
        y, R2 = load(f)
        assert R2 == R, "sample rate beda"
        seg = y[int(max(0.0, c) * R): int(d * R)]
        seg = seg * 10 ** ((target - lvl(seg)) / 20)
        xf = int(0.015 * R)
        ramp = np.linspace(0, 1, xf)
        seg = seg.copy(); seg[:xf] *= ramp; seg[-xf:] *= ramp[::-1]
        pieces += [x[prev:int(a * R)], seg]
        prev = int(b * R)
    pieces.append(x[prev:])
    y = np.concatenate(pieces)
    with wave.open(dst, "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(R); o.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f"{dst}: {len(y) / R:.2f}s ({len(items)} patch)")


if __name__ == "__main__":
    src, dst, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
    assert len(rest) % 5 == 0, __doc__
    items = [(float(rest[i]), float(rest[i + 1]), rest[i + 2], float(rest[i + 3]), float(rest[i + 4])) for i in range(0, len(rest), 5)]
    patch(src, dst, items)
