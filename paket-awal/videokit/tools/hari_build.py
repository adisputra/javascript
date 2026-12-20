"""Seri HARI (percakapan kaigo): narasi Algenib (p1/p2) + dialog Jepang (S = petugas/Kore, T = Tanaka-san/Enceladus)
-> vo.wav + vo.json untuk src/hariNN (timeline.ts membaca public/hNN/vo.json; VO_OFFSET ada di timeline.ts).
Pemakaian: cd /home/claude/hNN && python3 hari_build.py spec.json
Berkas yang dibutuhkan di folder kerja:
  p1.wav p1_raw.json p2.wav p2_raw.json   narasi (tts.py -> align.py / walign.py), satu segmen per baris [N] naskah
  s1.wav ... t1.wav ...                   dialog per kalimat (tts.py --voice Kore/Enceladus -> split.py)
spec.json:
  {"dialog": {"S1": {"wav": "s1.wav", "rom": "Tanaka-san, gokazoku ga irasshaimashita."},
              "SPs": {"wav": "s4.wav", "rom": "Gokazoku ga irasshaimashita.", "slow": true}, ...},
   "seq": [["n", 0, 0.5], ["S1", 0.5], ["wait", 1.5, "wait"], ["T1", 0.5], ["count", 4.0, "count"], ...]}
  "n", i, gap      -> baris narasi ke-i (p1 lalu p2, dihitung dari 0), lalu jeda `gap` dtk
  "<id>", gap      -> kalimat dialog dari "dialog" (speaker = huruf pertama id: S/T), lalu jeda
  "<jenis>", dtk, nama -> hening `dtk` dan tanda marks[nama] (mis. wait 1,5 dtk sebelum jawaban lansia, count 4 dtk latihan)
  "slow": true     -> klip yang sama diperlambat atempo 0,85 (pengulangan latihan)
Hasil: vo.wav (puncak dinormalkan 0,7; jalankan limit.sh sesudahnya), vo.json {segments:[{text,speaker,slow?,words}], marks}.
Narasi: jeda > 0,40 dtk di dalam satu baris dipendekkan ke 0,30 dtk. Level semua klip disamakan (-19,4 dB RMS ucapan)."""
import json, subprocess, sys, wave
import numpy as np

R = 24000


def load(p):
    w = wave.open(p); assert w.getframerate() == R, f"{p}: sample rate {w.getframerate()} != {R}"
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def lvl(a):
    e = a[np.abs(a) > 0.003]; return 20 * np.log10(np.sqrt(np.mean(e ** 2)) + 1e-9)


def norm(a, target=-19.4): return a * 10 ** ((target - lvl(a)) / 20)


def trim(a, th=0.01, pad=0.04):
    idx = np.where(np.abs(a) > th)[0]
    return a[max(0, idx[0] - int(pad * R)): idx[-1] + int(pad * R)]


def lines(part):
    """Narration lines with word timings (relative to the clip), long inner pauses shortened."""
    a = norm(load(f"{part}.wav")); j = json.load(open(f"{part}_raw.json"))
    out = []
    for s in j["segments"]:
        ws = [w for w in s["words"] if w["text"].strip()]
        pieces, words, t = [], [], 0.0
        cur = ws[0]["start_time"] - 0.06
        for i, w in enumerate(ws):
            if i > 0:
                gap = w["start_time"] - ws[i - 1]["end_time"]
                if gap > 0.40:
                    mid = (ws[i - 1]["end_time"] + w["start_time"]) / 2
                    seg = a[int(cur * R): int((mid - 0.15) * R)]; pieces.append(seg); t += len(seg) / R
                    cur = mid + 0.15
            words.append((w["text"], w["start_time"], w["end_time"], t - cur))
        end = ws[-1]["end_time"] + 0.08
        pieces.append(a[int(cur * R): int(end * R)])
        clip = np.concatenate(pieces)
        wl = [{"text": tx, "start_time": round(st + off, 3), "end_time": round(en + off, 3)} for tx, st, en, off in words]
        out.append((s["text"], clip, wl))
    return out


def dlg(d):
    a = trim(load(d["wav"]))
    if d.get("slow"):
        slow = d["wav"].replace(".wav", "_slow.wav")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", d["wav"], "-af", "atempo=0.85", slow], check=True)
        a = trim(load(slow))
    return norm(a)


spec = json.load(open(sys.argv[1] if len(sys.argv) > 1 else "spec.json"))
N = lines("p1") + lines("p2")
D = {k: dlg(v) for k, v in spec["dialog"].items()}
out, segs, marks, t = [], [], {}, 0.0
for item in spec["seq"]:
    kind = item[0]
    if kind == "n":
        text, clip, wl = N[item[1]]; gap = item[2]
        segs.append({"text": text, "speaker": "N", "words": [dict(w, start_time=round(w["start_time"] - wl[0]["start_time"] + 0.06 + t, 3),
                                                                     end_time=round(w["end_time"] - wl[0]["start_time"] + 0.06 + t, 3)) for w in wl]})
        out.append(clip); t += len(clip) / R
    elif kind in D:
        gap = item[1]; clip = D[kind]; rom = spec["dialog"][kind]["rom"]; d = len(clip) / R
        ws = rom.split(); wt = [len(x) + 1 for x in ws]; tot = sum(wt); acc = t + 0.04
        words = []
        for x, wg in zip(ws, wt):
            dd = (d - 0.08) * wg / tot; words.append({"text": x, "start_time": round(acc, 3), "end_time": round(acc + dd, 3)}); acc += dd
        segs.append({"text": rom, "speaker": kind[0], "slow": bool(spec["dialog"][kind].get("slow")), "words": words})
        out.append(clip); t += d
    else:  # silence + mark
        dur, name = item[1], item[2]
        marks[name] = round(t, 3); out.append(np.zeros(int(dur * R))); t += dur; gap = 0.0
    out.append(np.zeros(int(gap * R))); t += gap
vo = np.concatenate(out)
pk = np.abs(vo).max()
if pk > 0.7:
    vo = vo * 0.7 / pk
with wave.open("vo.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(vo, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump({"segments": segs, "marks": marks}, open("vo.json", "w"), ensure_ascii=False, indent=1)
print("dur %.2f peak %.2f" % (len(vo) / R, pk), marks)
for s in segs:
    print("%-2s %6.2f %s" % (s["speaker"], s["words"][0]["start_time"], s["text"][:70]))
