"""Cek pelafalan: transkripsi audio dengan Gemini.
Pemakaian: python3 stt.py <audio.wav> [bahasa]   (default: Indonesia)
"""
import base64, json, os, sys, urllib.request
KEY = open(os.path.join(os.path.dirname(__file__), '.key')).read().strip()
lang = sys.argv[2] if len(sys.argv) > 2 else 'Indonesia'
data = base64.b64encode(open(sys.argv[1], 'rb').read()).decode()
body = {"contents": [{"parts": [{"inline_data": {"mime_type": "audio/wav", "data": data}},
        {"text": f"Transkripsikan audio berbahasa {lang} ini kata demi kata, apa adanya. Hanya teksnya."}]}]}
model = os.environ.get('STT_MODEL', 'gemini-3.5-flash')
req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
      data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
r = json.load(urllib.request.urlopen(req, timeout=120))
print(r['candidates'][0]['content']['parts'][0]['text'].strip())
