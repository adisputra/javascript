"""Penyelarasan naskah <-> audio tanpa model (berdasarkan jeda diam).
Pemakaian: python3 align.py <naskah.txt> <audio.wav> <out.json>
Output format sama dengan JSON ElevenLabs: {"segments":[{"text","words":[{"text","start_time","end_time"}]}]}
"""
import json, re, sys, wave
import numpy as np

txt_path, wav_path, out_path = sys.argv[1:4]
w = wave.open(wav_path)
sr = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)
if w.getnchannels() == 2:
    a = a.reshape(-1, 2).mean(1)
hop = int(sr * 0.01)
n = len(a) // hop
rms = np.sqrt((a[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-9)
db = 20 * np.log10(rms / 32768)
ref = np.percentile(db[db > -80], 90)
speech = db > ref - 32
# rapikan: isi lubang kecil < 80 ms
i = 0
while i < n:
    if not speech[i]:
        j = i
        while j < n and not speech[j]:
            j += 1
        if j - i < 8 and i > 0 and j < n:
            speech[i:j] = True
        i = j
    else:
        i += 1
idx = np.where(speech)[0]
t0, t1 = idx[0] * 0.01, (idx[-1] + 1) * 0.01
# daftar jeda >= 0.18 s di dalam ucapan
sil = []
i = idx[0]
while i <= idx[-1]:
    if not speech[i]:
        j = i
        while not speech[j]:
            j += 1
        if (j - i) * 0.01 >= 0.18:
            sil.append((i * 0.01, j * 0.01))
        i = j
    else:
        i += 1

# frasa dari naskah
lines = [l.strip() for l in open(txt_path).read().split('\n') if l.strip()]
phrases = []  # (line_idx, [words])
for li, line in enumerate(lines):
    cur = []
    for wd in line.split():
        cur.append(wd)
        if re.search(r'[.,?!:;]["”]?$', wd):
            phrases.append((li, cur)); cur = []
    if cur:
        phrases.append((li, cur))
weights = [sum(len(re.sub(r'\W', '', x)) + 1.5 for x in ws) + 2 for _, ws in phrases]
P = len(phrases)
total_sil = sum(b - a_ for a_, b in sil)
speech_len = (t1 - t0) - total_sil
cumw = np.cumsum(weights) / sum(weights)
expected = [c * speech_len for c in cumw[:-1]]  # posisi batas dalam "waktu ucapan"
# posisi tiap jeda dalam waktu ucapan
spos = []
acc = 0.0
prev = t0
for (s, e) in sil:
    acc += s - prev
    spos.append(acc)
    prev = e
S = len(sil)
rate = speech_len / sum(weights)
# titik batas: indeks 0 = awal ucapan, 1..S = jeda, S+1 = akhir ucapan
bt_s = [t0] + [x[0] for x in sil] + [t1]    # waktu mulai jeda (akhir ucapan sebelumnya)
bt_e = [t0] + [x[1] for x in sil] + [t1]    # waktu akhir jeda (awal ucapan berikutnya)
pos = [0.0] + spos + [speech_len]           # posisi waktu-ucapan
INF = 1e18
best = {(0, 0): (0.0, None)}
order = sorted(best)
import math
for p in range(P):
    for j in range(S + 2):
        if (p, j) not in best:
            continue
        c0 = best[(p, j)][0]
        for g in (1, 2, 3):
            if p + g > P:
                break
            W = sum(weights[p:p + g])
            for k in range(j + 1, min(S + 2, j + 12)):
                if k == S + 1 and p + g != P:
                    continue
                d = pos[k] - pos[j]
                skipped = sum(max(0, sil[m - 1][1] - sil[m - 1][0] - 0.15) for m in range(j + 1, k))
                cost = c0 + 4.0 * math.log(max(d, 0.05) / (rate * W)) ** 2 + 6.0 * skipped + 0.6 * (g - 1) + 0.4 * (k - j - 1)
                key = (p + g, k)
                if key not in best or cost < best[key][0]:
                    best[key] = (cost, (p, j, g))
key = (P, S + 1)
groups = []
while best[key][1] is not None:
    p, j, g = best[key][1]
    groups.append((p, g, j, key[1]))
    key = (p, j)
groups.reverse()
starts, ends = [None] * P, [None] * P
match = {}
for p, g, j, k in groups:
    lo, hi = bt_e[j], bt_s[k]
    W = sum(weights[p:p + g])
    acc = lo
    for m in range(p, p + g):
        starts[m] = acc
        acc += (hi - lo) * weights[m] / W
        ends[m] = acc
    match[p] = k
# kata di dalam frasa
segs = {}
for p, (li, ws) in enumerate(phrases):
    s, e = starts[p], ends[p]
    wts = [len(re.sub(r'\W', '', x)) + 1.5 for x in ws]
    tot = sum(wts)
    acc = s
    out = segs.setdefault(li, [])
    for x, wt in zip(ws, wts):
        d = (e - s) * wt / tot
        out.append({'text': x, 'start_time': round(acc, 3), 'end_time': round(acc + d, 3)})
        out.append({'text': ' ', 'start_time': round(acc + d, 3), 'end_time': round(acc + d, 3)})
        acc += d
res = {'segments': [{'text': lines[li], 'words': segs[li]} for li in sorted(segs)]}
json.dump(res, open(out_path, 'w'), ensure_ascii=False, indent=1)
print('frasa', P, 'jeda', S, 'cocok', len(match), 'ucapan %.2f-%.2f' % (t0, t1))
for p, (li, ws) in enumerate(phrases):
    print('%6.2f-%6.2f  %s' % (starts[p], ends[p], ' '.join(ws)))
