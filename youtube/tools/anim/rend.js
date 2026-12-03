const {chromium}=require('playwright');const path=require('path');
const [,,mode,a,b]=process.argv;
(async()=>{const br=await chromium.launch();const pg=await br.newPage({viewport:{width:1920,height:1080}});
await pg.goto('file://'+path.join(__dirname,process.env.PAGE||'page.html'));await pg.evaluate(()=>document.fonts.ready);
const ts= mode==='test'? a.split(',').map(Number) : (()=>{const r=[];for(let f=Number(a);f<Number(b);f++)r.push(f/30);return r})();
let k=0;for(const t of ts){await pg.evaluate(t=>render(t),t);
 await pg.waitForFunction(()=>[...document.images].filter(i=>i.offsetParent).every(i=>i.complete&&i.naturalWidth>0),null,{timeout:10000}).catch(()=>{});
 const name= mode==='test'?`test/t_${t}.jpg`:`frames/${String(Math.round(t*30)).padStart(5,'0')}.jpg`;
 await pg.screenshot({path:path.join(__dirname,name),type:'jpeg',quality:90});k++;}
await br.close();console.log('done',k);})();
