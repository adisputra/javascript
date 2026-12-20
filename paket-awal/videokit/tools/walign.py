"""Penyelarasan naskah <-> audio berbasis whisper.cpp (dipakai bila align.py gagal, mis. derau latar sekitar -48 dB
membuat jeda tidak terdeteksi: "cocok" jauh di bawah jumlah frasa).
Pemakaian:
  ffmpeg -i p1.wav -ar 16000 -ac 1 p1_16.wav
  whisper-cli -m ggml-small.bin -l id -f p1_16.wav -np -ml 1 -sow -oj -of p1_w --prompt "istilah1, istilah2"
  python3 walign.py p1.txt p1_w.json p1_raw.json [p1.wav]
Keluaran sama dengan align.py: {"segments":[{"text": baris, "words":[{"text","start_time","end_time"}, {"text":" ",..}]}]}
(satu segmen per baris naskah yang tidak kosong). Bila <audio.wav> diberikan, akhir kata terakhir tiap baris dipotong
ke awal jeda diam berikutnya dan awal baris digeser ke akhir jeda (whisper cenderung meleset ±0,5 dtk di batas baris).
Cetak "words N matched M"; M/N di bawah ±90 % = periksa manual."""
import difflib, json, re, sys, wave
import numpy as np

txt, wj, outp = sys.argv[1:4]
wav = sys.argv[4] if len(sys.argv) > 4 else None
norm = lambda s: re.sub(r"[^0-9a-z]", "", s.lower())
lines = [l.strip() for l in open(txt).read().split("\n") if l.strip()]
script = [(li, w) for li, l in enumerate(lines) for w in l.split()]
W = json.load(open(wj))["transcription"]
hyp = []  # (norm text, start, end)
for t in W:
    s = t["text"].strip()
    if not s or s.startswith("["):
        continue
    a, b = t["offsets"]["from"] / 1000, t["offsets"]["to"] / 1000
    # whisper may glue punctuation or split a word: merge pieces without leading space into the previous word
    if hyp and not t["text"].startswith(" ") and norm(s):
        p = hyp[-1]; hyp[-1] = (p[0] + norm(s), p[1], max(p[2], b)); continue
    if norm(s):
        hyp.append((norm(s), a, b))
A = [norm(w) for _, w in script]
B = [h[0] for h in hyp]
times = [None] * len(A)
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1):
            times[i1 + k] = (hyp[j1 + k][1], hyp[j1 + k][2])
    elif tag == "replace" and j2 > j1:
        # spread the script words over the whisper span (e.g. "kang-soku" vs "kangsoku")
        s0, e0 = hyp[j1][1], hyp[j2 - 1][2]
        n = i2 - i1
        for k in range(n):
            times[i1 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
matched = sum(1 for o in sm.get_opcodes() if o[0] == "equal" for _ in range(o[2] - o[1]))
# interpolate the rest
known = [i for i, t in enumerate(times) if t]
for i in range(len(times)):
    if times[i]:
        continue
    lo = max([k for k in known if k < i], default=None)
    hi = min([k for k in known if k > i], default=None)
    s = times[lo][1] if lo is not None else 0.0
    e = times[hi][0] if hi is not None else s + 0.4
    run = [k for k in range(len(times)) if (lo is None or k > lo) and (hi is None or k < hi)]
    pos = run.index(i); n = len(run)
    times[i] = (s + (e - s) * pos / n, s + (e - s) * (pos + 1) / n)
# optional snap of line edges to silences
if wav:
    w = wave.open(wav); R = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
    hop = int(R * 0.01); n = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-9) / 32768)
    q = db < np.percentile(db[db > -80], 90) - 30
    sil, i = [], 0
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]:
                j += 1
            if (j - i) >= 25:
                sil.append((i * 0.01, j * 0.01))
            i = j
        else:
            i += 1
    last = {}
    for k, (li, _) in enumerate(script):
        last[li] = k
    first = {li: min(k for k, (l2, _) in enumerate(script) if l2 == li) for li in last}
    for li in sorted(last)[:-1]:
        k, k2 = last[li], first[li + 1] if li + 1 in first else None
        if k2 is None:
            continue
        lo, hi = times[k][0], times[k2][1]
        cand = [s for s in sil if lo < s[0] < hi]
        if cand:
            s = max(cand, key=lambda z: z[1] - z[0])
            times[k] = (times[k][0], min(times[k][1], s[0]) if times[k][1] > s[0] else times[k][1])
            if times[k][1] <= times[k][0]:
                times[k] = (times[k][0], times[k][0] + 0.25)
            if times[k2][0] < s[1]:
                times[k2] = (s[1], max(times[k2][1], s[1] + 0.2))
segs = {}
for (li, wd), (s, e) in zip(script, times):
    segs.setdefault(li, []).extend([{"text": wd, "start_time": round(s, 3), "end_time": round(e, 3)},
                                     {"text": " ", "start_time": round(e, 3), "end_time": round(e, 3)}])
json.dump({"segments": [{"text": lines[li], "words": segs[li]} for li in sorted(segs)]}, open(outp, "w"), ensure_ascii=False, indent=1)
print("words", len(A), "matched", matched)
for li in sorted(segs):
    ws = [w for w in segs[li] if w["text"].strip()]
    print("%6.2f-%6.2f  %s" % (ws[0]["start_time"], ws[-1]["end_time"], lines[li][:70]))
