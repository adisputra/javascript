const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2});
await p.goto('https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/hukushi_kaigo/kaigo_koureisha/ninchi/index.html',{waitUntil:'networkidle',timeout:60000});
const r=await p.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const t=n.textContent.trim();if(/サポーター|オレンジ|キャラバン/.test(t)){const rg=document.createRange();rg.selectNodeContents(n);const bb=rg.getBoundingClientRect();out.push({t:t.slice(0,80),x:bb.x,y:bb.y+scrollY,w:bb.width,h:bb.height});}}
return {title:document.title,h:document.body.scrollHeight,out};});
console.log(JSON.stringify(r,null,1));
await p.screenshot({path:__dirname+'/src/mhlw_full.png',fullPage:true});await b.close();})();
