# Preview-only: fake vo.json (even word timings) + silent vo.wav from a script's voice sections. NOT for delivery.
import sys, re, json, wave
md, outdir = sys.argv[1], sys.argv[2]
txt = open(md).read()
parts = re.findall(r"### Naskah suara — Bagian \d[^\n]*\n(.*?)(?=\n### )", txt, re.S)
segs, t = [], 0.3
for pi, p in enumerate(parts):
    if pi: t += 1.0
    for para in [x.strip() for x in p.strip().split("\n") if x.strip()]:
        words = []
        for w in para.split():
            d = 0.25 + 0.035 * len(w)
            words.append({"text": w, "start_time": round(t, 3), "end_time": round(t + d, 3)})
            words.append({"text": " ", "start_time": round(t + d, 3), "end_time": round(t + d, 3)})
            t += d + (0.45 if w[-1] in ".?!" else 0.2 if w[-1] == "," else 0.05)
        segs.append({"text": para, "words": words[:-1]})
        t += 0.5
json.dump({"segments": segs}, open(outdir + "/vo.json", "w"), ensure_ascii=False)
n = int((t + 0.2) * 24000)
w = wave.open(outdir + "/vo.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b"\0\0" * n); w.close()
print("dur", round(t, 2), "segs", len(segs))
