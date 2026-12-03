import json,re
segs=json.load(open('words.json'))
words=[(w['w'].strip(),w['s'],w['e']) for s in segs for w in s['words']]
fix=[(r'\btokuyo\b','tokuyō'),(r'\bjuyo\b','juyō'),(r'\bjiritsu shi and\b','jiritsu shien'),(r'\bjiritsu shi\b','jiritsu shien'),(r'\b9 11\b','911'),(r'giritsu, shi, and','jiritsu shien:'),(r'9 -11','911'),(r'\bIn the US\b','In the U.S.'),(r'on earth','on Earth'),(r'the pharmacists','the pharmacist'),(r'I read everyone','I read every one'),(r'\bhelpless\b','help less')]
chunks=[];cur=[]
for w in words:
    cur.append(w); text=' '.join(x[0] for x in cur)
    if len(text)>=38 or w[0][-1:] in '.?!' or (cur[-1][2]-cur[0][1])>3.2:
        chunks.append(cur);cur=[]
if cur: chunks.append(cur)
ts=lambda t:f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
srt=lambda t:f"{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(round(t%1*1000))%1000:03d}"
ass=["[Script Info]","ScriptType: v4.00+","PlayResX: 1920","PlayResY: 1080","","[V4+ Styles]",
"Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: Sub,Inter,54,&H00FFFFFF,&H00FFFFFF,&H00000000,&HA0000000,1,0,0,0,100,100,0,0,3,14,0,2,200,200,60,1","","[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
out=[]
for i,c in enumerate(chunks):
    t=' '.join(x[0] for x in c)
    for a,b in fix: t=re.sub(a,b,t,flags=re.I)
    s=c[0][1]; e=max(c[-1][2], s+0.8)
    if i+1<len(chunks): e=min(e+0.25,chunks[i+1][0][1])
    ass.append(f"Dialogue: 0,{ts(s)},{ts(e)},Sub,,0,0,0,,{t}"); out.append(f"{i+1}\n{srt(s)} --> {srt(e)}\n{t}\n")
open('subs.ass','w').write('\n'.join(ass)); open('subs.srt','w').write('\n'.join(out))
print(len(chunks),'subtitle lines'); print('\n'.join(out[:3]))
