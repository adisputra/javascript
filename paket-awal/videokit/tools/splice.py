"""Gabung p1+p2 (Gemini), samakan level, jeda 1.1 dtk antar bagian, sisip 1.5 dtk setelah opsi B kuis.
Pakai: python3 splice.py <dir> <ins_p2_time>  -> vo.wav, vo.json, mencetak kata@waktu_video"""
import sys, json, re, wave, numpy as np
d = sys.argv[1]; ins_p2 = float(sys.argv[2])
# Ejaan suara -> ejaan subtitle (tambahkan sesuai kebutuhan), mis. {'sang': 'san'}
FIX = {'sang': 'san'}
def fix(t):
    def rep(m):
        w = m.group(0); r = FIX.get(w.lower())
        if not r: return w
        return r[0].upper() + r[1:] if w[0].isupper() else r
    return re.sub(r"[A-Za-z][A-Za-z\-]*[A-Za-z]", lambda m: rep(m) if m.group(0).lower() in FIX else re.sub(r'-sang\b', '-san', m.group(0)), t)
def load(p):
    w = wave.open(p); r = w.getframerate()
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768, r
a1, R = load(f'{d}/p1.wav'); a2, _ = load(f'{d}/p2.wav')
def lvl(a):
    e = a[np.abs(a) > 0.003]; return 20 * np.log10(np.sqrt(np.mean(e ** 2)) + 1e-9)
g1, g2 = 10 ** ((-19.4 - lvl(a1)) / 20), 10 ** ((-19.4 - lvl(a2)) / 20)
j1 = json.load(open(f'{d}/p1_raw.json')); j2 = json.load(open(f'{d}/p2_raw.json'))
def words(j): return [w for s in j['segments'] for w in s['words'] if w['text'].strip()]
end1 = words(j1)[-1]['end_time']; st2 = words(j2)[0]['start_time']
c1 = a1[:int((end1 + 0.05) * R)] * g1
c2 = a2[int(max(0, st2 - 0.05) * R):] * g2
OFF2 = end1 + 1.1 - st2
vo = np.concatenate([c1, np.zeros(int(1.0 * R)), c2])
INS = OFF2 + ins_p2
k = int(INS * R)
win = vo[k - int(0.1 * R): k + int(0.1 * R)]
print('OFF2 %.2f INS %.2f rms_at_INS %.1f dB' % (OFF2, INS, 20 * np.log10(np.sqrt(np.mean(win ** 2)) + 1e-9)))
vo = np.concatenate([vo[:k], np.zeros(int(1.5 * R)), vo[k:]])
vo = np.tanh(vo * 1.0) if np.abs(vo).max() > 0.95 else vo
with wave.open(f'{d}/vo.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(vo, -1, 1) * 32767).astype(np.int16).tobytes())
segs = []
for j, off in ((j1, 0.0), (j2, OFF2)):
    for s in j['segments']:
        ws = []
        for w in s['words']:
            w = dict(w); w['start_time'] += off; w['end_time'] += off
            if w['start_time'] >= INS: w['start_time'] += 1.5; w['end_time'] += 1.5
            w['text'] = fix(w['text']); ws.append(w)
        segs.append({'text': fix(s['text']), 'words': ws})
json.dump({'segments': segs}, open(f'{d}/vo.json', 'w'), ensure_ascii=False, indent=1)
print('vo dur %.2f' % (len(vo) / R))
for s in segs:
    print(' '.join('%s@%.2f' % (w['text'], w['start_time'] + 1) for w in s['words'] if w['text'].strip()))
