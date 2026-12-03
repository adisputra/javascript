const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2});
await p.goto('https://www.stat.go.jp/data/topics/topi1490.html',{waitUntil:'networkidle',timeout:60000});
const info=await p.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const t=n.textContent;if(/29\.6/.test(t)||/3624万/.test(t)){const r=document.createRange();const i=t.search(/29\.6|3624万/);r.setStart(n,Math.max(0,i-30));r.setEnd(n,Math.min(t.length,i+40));const b=r.getBoundingClientRect();out.push({t:t.slice(Math.max(0,i-30),i+40),x:b.x,y:b.y+scrollY,w:b.width,h:b.height});}}
return {title:document.title,out};});
console.log(JSON.stringify(info,null,1));
await p.screenshot({path:__dirname+'/src/stat_full.png',fullPage:true});
await b.close();})();
