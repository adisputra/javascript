"""Gemini TTS -> WAV 24 kHz mono.
Pemakaian: python3 tts.py <naskah.txt> <out.wav> [model] [style] [--voice NAMA] [--style TEKS]
  model    gemini-2.5-flash-preview-tts (default) atau gemini-3.1-flash-tts-preview (cadangan). Model lain DILARANG.
  --voice  suara prebuilt Gemini (default: env TTS_VOICE, lalu Algenib). Hari: Algenib (narasi), Kore (petugas), Enceladus (lansia).
  --style  instruksi gaya di depan teks (sama dengan argumen posisi ke-4).
Kunci API dibaca dari tts/.key dan dikirim di header x-goog-api-key. Di Claude Code cloud kunci disuntikkan proxy:
isi .key dengan teks apa saja (mis. "proxy-injected"). Jangan pernah menulis kunci asli ke repo, log, atau chat.
Kode keluar 3 = kuota habis (HTTP 429): jangan diulang, pindah ke model cadangan atau berhenti.
"""
import base64, json, os, sys, time, urllib.error, urllib.request, wave

ALLOWED = {"gemini-2.5-flash-preview-tts", "gemini-3.1-flash-tts-preview"}
voice = os.environ.get("TTS_VOICE", "Algenib")
opt_style = None
args, a, i = [], sys.argv[1:], 0
while i < len(a):
    if a[i] == "--voice":
        voice = a[i + 1]; i += 2
    elif a[i] == "--style":
        opt_style = a[i + 1]; i += 2
    else:
        args.append(a[i]); i += 1
if len(args) < 2:
    sys.exit(__doc__)
text = open(args[0]).read().strip()
out = args[1]
model = args[2] if len(args) > 2 else "gemini-2.5-flash-preview-tts"
if model not in ALLOWED:
    sys.exit(f"model {model} tidak diizinkan; pakai salah satu: {sorted(ALLOWED)}")
style = opt_style if opt_style is not None else (args[3] if len(args) > 3 else "")
KEY = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".key")).read().strip()
prompt = (style + "\n\n" + text) if style else text
body = {"contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseModalities": ["AUDIO"],
                             "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
res = None
for attempt in range(3):
    try:
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
        res = json.load(urllib.request.urlopen(req, timeout=300))
        break
    except urllib.error.HTTPError as e:
        msg = e.read().decode()[:400]
        print("HTTP", e.code, msg)
        if e.code == 429:
            print("KUOTA HABIS untuk", model); sys.exit(3)
        if e.code < 500:
            sys.exit(1)
        time.sleep(5)
    except (urllib.error.URLError, TimeoutError) as e:
        print("jaringan:", e); time.sleep(5)
if res is None:
    sys.exit(1)
part = res["candidates"][0]["content"]["parts"][0]["inlineData"]
pcm = base64.b64decode(part["data"])
if pcm[:4] == b"RIFF":
    open(out, "wb").write(pcm)
    w = wave.open(out); print(out, voice, model, part.get("mimeType"), round(w.getnframes() / w.getframerate(), 2), "s"); sys.exit(0)
rate = 24000
if "rate=" in part.get("mimeType", ""):
    rate = int(part["mimeType"].split("rate=")[1].split(";")[0])
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
print(out, voice, model, part.get("mimeType"), round(len(pcm) / 2 / rate, 2), "s")
