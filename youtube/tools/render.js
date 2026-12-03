const {chromium}=require('playwright');const fs=require('fs');
const cards=JSON.parse(fs.readFileSync('cards.json'));
const esc=s=>(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const css=`*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;padding:80px 160px 190px;overflow:hidden}
.light{background:#F5EFE6;color:#2A2420}.dark{background:#22302F;color:#F5EFE6}.alert{background:#8C2F25;color:#FFF5EC}
.light .acc{color:#D9691F}.dark .acc,.alert .acc{color:#F2A65A}
.wrap{text-align:center;max-width:1600px}
h1{font-size:104px;line-height:1.08;font-weight:800;letter-spacing:-2px}
.sub{font-size:46px;margin-top:34px;opacity:.78;font-weight:500;line-height:1.3}
.bar{width:120px;height:10px;border-radius:5px;background:#E07A2E;margin:0 auto 46px}
.stat{font-size:250px;font-weight:900;letter-spacing:-8px;line-height:1}
.kanji{font-family:'IPAGothic';font-size:230px;line-height:1.1}
.romaji{font-size:72px;font-style:italic;margin-top:20px;font-weight:600}
.eyebrow{font-size:44px;font-weight:800;letter-spacing:10px;text-transform:uppercase}
.list{text-align:left;font-size:66px;font-weight:700;line-height:1.6;margin-top:30px}
.list span{display:inline-block;width:90px;color:#E07A2E;font-weight:900}
.flow{background:radial-gradient(circle at 30% 30%,#3d4f4c,#161f1e);color:#E9E2D6}
.box{border:5px dashed rgba(233,226,214,.45);border-radius:36px;padding:70px 90px}
.bub{font-size:62px;font-weight:700;padding:38px 56px;border-radius:40px;margin:26px 0;text-align:left;display:flex;gap:34px;align-items:center}
.no{background:#F3D9D2;color:#7A2A1E}.yes{background:#D8EAD9;color:#1F4D2C}
.row{display:flex;gap:60px;font-size:80px;font-weight:700;margin:18px 0;text-align:left}.row b{color:#D9691F;width:300px}`;
function body(c){const st=c.style||'light';switch(c.type){
case 'big':return [st,`<div class=wrap><div class=bar></div><h1>${esc(c.t)}</h1>${c.s?`<div class=sub>${esc(c.s)}</div>`:''}</div>`];
case 'stat':return ['light',`<div class=wrap><div class="stat acc">${esc(c.v)}</div><div class=sub style="font-size:58px;opacity:.9">${esc(c.l)}</div></div>`];
case 'lesson':return ['dark',`<div class=wrap><div class="eyebrow acc">Lesson ${c.n}</div><div class=bar style="margin-top:40px"></div><h1 style="font-size:128px">${esc(c.t)}</h1></div>`];
case 'jp':return ['dark',`<div class=wrap><div class=kanji>${c.k}</div><div class="romaji acc">${esc(c.r)}</div><div class=sub>= ${esc(c.m)}</div></div>`];
case 'dialog':return ['light',`<div class=wrap style="width:1300px"><div class="bub no"><span style="font-size:80px">✕</span>"He's gone."</div><div class="bub yes"><span style="font-size:80px">✓</span>"Tell me about him. How did you two meet?"</div></div>`];
case 'schedule':return ['light',`<div class=wrap><div class="eyebrow acc" style="margin-bottom:50px">A day's rhythm</div>${[['8:00','Breakfast'],['10:00','Tea'],['12:00','Lunch']].map(r=>`<div class=row><b>${r[0]}</b>${r[1]}</div>`).join('')}<div class=sub>Same order. Same time. Every day.</div></div>`];
case 'list':return ['light',`<div class=wrap><div class="eyebrow acc">${esc(c.title)}</div><div class=list>${c.items.map((x,i)=>`<div><span>${i+1}</span>${esc(x)}</div>`).join('')}</div></div>`];
case 'flow':return ['flow',`<div class="wrap box"><div class=eyebrow style="font-size:36px;opacity:.7">Google Flow clip #${c.n} · placeholder</div><h1 style="font-size:70px;margin-top:30px;font-weight:700">${esc(c.desc)}</h1><div class=sub style="font-size:36px">replace with your generated clip</div></div>`];}}
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
for(const c of cards){const [cls,html]=body(c);await p.setContent(`<html><head><style>${css}</style></head><body class=${cls}>${html}</body></html>`);await p.screenshot({path:`png/${String(c.id).padStart(2,'0')}.png`});}
await b.close();console.log('rendered',cards.length)})();
