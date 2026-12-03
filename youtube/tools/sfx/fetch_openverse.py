import urllib.error,json,os,re,sys,time,urllib.request,urllib.parse
import urllib.request as _u
_o=_u.build_opener(); _o.addheaders=[("User-Agent","sfx-fetch/1.0")]; _u.install_opener(_o)
LIB=sys.argv[1]
Q=[('whoosh','whoosh',1200,6),('whoosh','swoosh',1200,5),('paper','page turn',1500,5),('paper','paper flip',1500,3),
   ('typing','typewriter',3000,4),('typing','typewriter key',1500,3),('click','mouse click',2500,4),('pop','pop',800,5),
   ('hit','thud',1500,5),('hit','hit impact',1500,3),('beep','beep',1500,5),('chime','ding',1600,3)]
cred=[]
for folder,q,maxms,n in Q:
    u='https://api.openverse.org/v1/audio/?'+urllib.parse.urlencode(dict(q=q,license='cc0',page_size=20))
    while True:
        try: d=json.load(urllib.request.urlopen(u,timeout=30)); break
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
            w=int(e.headers.get('retry-after','60'))+5; print('wait',w,flush=True); time.sleep(w)
    time.sleep(4)
    got=0
    for r in d.get('results',[]):
        if got>=n: break
        if not r.get('duration') or r['duration']>maxms: continue
        os.makedirs(f'{LIB}/{folder}',exist_ok=True)
        name=re.sub(r'[^A-Za-z0-9]+','_',r['title'])[:40].strip('_')+'_'+r['id'][:6]
        ext=(r.get('filetype') or 'mp3')
        p=f'{LIB}/{folder}/{folder}_{name}.{ext}'
        if os.path.exists(p): continue
        try:
            urllib.request.urlretrieve(r['url'],p); got+=1
            cred.append(dict(file=os.path.relpath(p,LIB),title=r['title'],creator=r.get('creator'),license='CC0 '+str(r.get('license_version','')),source=r.get('foreign_landing_url')))
            print(folder,'|',r['title'],'|',r['duration'])
        except Exception as e: print('fail',r['title'],e)
json.dump(cred,open(f'{LIB}/CREDITS.json','w'),indent=1)
