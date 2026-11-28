"""Timing PERKIRAAN (tanpa suara) meniru tempo Algenib dari video 31.
Pakai: python3 fake_vo.py <dir> <nomor>  -> <dir>/vo.json + vo.wav (hening), format sama dengan splice.py.
Ganti dengan tts.py + align.py + splice.py begitu API key tersedia."""
import sys, json, re, wave, importlib.util
d, n = sys.argv[1], sys.argv[2]
spec = importlib.util.spec_from_file_location('sp', '/home/claude/tools/splice_fix.py'); sp = importlib.util.module_from_spec(spec); spec.loader.exec_module(sp)
GAP = {'.': 0.82, ',': 0.37, '?': 0.99, ':': 0.32, '!': 0.85}
def run(text, t):
    segs = []
    for para in [p for p in text.split('\n') if p.strip()]:
        ws = []
        for w in para.split():
            dur = 0.042 * len(w) + 0.12
            ws.append({'text': sp.fix(w), 'start_time': round(t, 3), 'end_time': round(t + dur, 3)})
            t += dur + GAP.get(w[-1], 0.0)
        segs.append({'text': sp.fix(para), 'words': ws})
    return segs, t
t = 0.27
s1, t = run(open(f'{d}/naskah{n}_bag1.txt').read(), t)
t += 1.1
s2, t = run(open(f'{d}/naskah{n}_bag2.txt').read(), t)
# sisip 1,5 dtk setelah opsi B kuis (sebelum "Simpan")
ins = next(w['start_time'] for s in s2 for w in s['words'] if w['text'].startswith('Simpan')) - 0.3
for s in s2:
    for w in s['words']:
        if w['start_time'] >= ins: w['start_time'] += 1.5; w['end_time'] += 1.5
t += 1.5
json.dump({'segments': s1 + s2}, open(f'{d}/vo.json', 'w'), ensure_ascii=False, indent=1)
R = 24000
with wave.open(f'{d}/vo.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes(b'\0\0' * int((t + 0.5) * R))
print('vo dur %.2f (PERKIRAAN)' % t)
for s in s1 + s2:
    print(' '.join('%s@%.2f' % (w['text'], w['start_time'] + 1) for w in s['words']))
