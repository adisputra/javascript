"""Gemini TTS -> WAV 24 kHz mono.
Pemakaian: python3 tts.py <naskah.txt> <out.wav> [model] [style]
Suara: env TTS_VOICE (default Algenib). Kunci API di tts/.key (jangan di-commit).
"""
import base64, json, sys, time, urllib.request, wave, os

KEY = open(os.path.join(os.path.dirname(__file__), '.key')).read().strip()
text = open(sys.argv[1]).read().strip()
out = sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else 'gemini-2.5-flash-preview-tts'
style = sys.argv[4] if len(sys.argv) > 4 else ''
prompt = (style + '\n\n' + text) if style else text
body = {"contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseModalities": ["AUDIO"],
                             "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": os.environ.get("TTS_VOICE", "Algenib")}}}}}
url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
for attempt in range(3):
    try:
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
        res = json.load(urllib.request.urlopen(req, timeout=300))
        break
    except urllib.error.HTTPError as e:
        print('HTTP', e.code, e.read().decode()[:400]); time.sleep(5)
else:
    sys.exit(1)
part = res['candidates'][0]['content']['parts'][0]['inlineData']
pcm = base64.b64decode(part['data'])
if pcm[:4] == b'RIFF':
    open(out, 'wb').write(pcm)
    w = wave.open(out); print(out, part.get('mimeType'), round(w.getnframes() / w.getframerate(), 2), 's'); sys.exit(0)
rate = 24000
if 'rate=' in part.get('mimeType', ''):
    rate = int(part['mimeType'].split('rate=')[1].split(';')[0])
with wave.open(out, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
print(out, part.get('mimeType'), round(len(pcm) / 2 / rate, 2), 's')
