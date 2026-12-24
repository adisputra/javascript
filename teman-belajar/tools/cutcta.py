"""Potong narasi CTA dari vo.wav + vo.json (penutup baru tanpa CTA, keputusan 24 Des).
Pakai: python3 cutcta.py <in_dir> <out_dir> [kata=Simpan] [tail=0.6]
Memotong tepat sebelum kemunculan TERAKHIR kata `kata` (di tengah jeda, `tail` dtk setelah akhir kata sebelumnya,
dibatasi setengah jeda), fade-out 80 ms, lalu membuang kata/segmen mulai kata itu dari vo.json.
Mencetak jeda yang tersisa dan level di titik potong (harus senyap)."""
import json, sys, wave, numpy as np
src, dst = sys.argv[1], sys.argv[2]
key = sys.argv[3] if len(sys.argv) > 3 else 'Simpan'
tail = float(sys.argv[4]) if len(sys.argv) > 4 else 0.6
d = json.load(open(f'{src}/vo.json'))
flat = [(si, wi, w) for si, s in enumerate(d['segments']) for wi, w in enumerate(s['words']) if w['text'].strip()]
idx = max(i for i, (_, _, w) in enumerate(flat) if w['text'].strip(' ,.?!"').startswith(key))
si, wi, kw = flat[idx]
prev = flat[idx - 1][2]
gap = kw['start_time'] - prev['end_time']
cut = prev['end_time'] + min(tail, gap / 2)
w = wave.open(f'{src}/vo.wav'); R = w.getframerate(); n = w.getnframes()
a = np.frombuffer(w.readframes(n), np.int16).astype(np.float32)
k = int(cut * R)
win = a[max(0, k - int(0.1 * R)):k + int(0.1 * R)] / 32768
print(f'kata "{kw["text"].strip()}" @ {kw["start_time"]:.2f}, kata sebelumnya "{prev["text"].strip()}" berakhir {prev["end_time"]:.2f}, jeda {gap:.2f}s')
print(f'potong di {cut:.2f}s (level sekitar titik potong {20 * np.log10(np.sqrt(np.mean(win ** 2)) + 1e-9):.1f} dB)')
out = a[:k].copy()
f = int(0.08 * R)
out[-f:] *= np.linspace(1, 0, f)
with wave.open(f'{dst}/vo.wav', 'wb') as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(R); o.writeframes(out.astype(np.int16).tobytes())
segs = []
for s_i, s in enumerate(d['segments']):
    if s_i < si:
        segs.append(s)
    elif s_i == si:
        ws = s['words'][:wi]
        if any(x['text'].strip() for x in ws):
            segs.append({**s, 'words': ws, 'text': ''.join(x['text'] for x in ws).strip()})
json.dump({**d, 'segments': segs}, open(f'{dst}/vo.json', 'w'), ensure_ascii=False, indent=1)
print(f'vo {n / R:.2f}s -> {k / R:.2f}s; kata terakhir: "{segs[-1]["words"][-1]["text"].strip() or segs[-1]["words"][-2]["text"]}"')
