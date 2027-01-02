// Build 124 (audit Part 21 #11): the 7 city cards on the logged-out first page use sharp 674px copies (Real-ESRGAN),
// not the 337px ones. Checks every card photo loads, is >= 2x the shown width on a phone, old files are not asked for,
// the cards keep their size. VP=phone for the phone run. SHOT=<dir> saves a screenshot of the cards.
const L=require('./lib');(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m);}else{fail++;console.log('FAIL '+m);}};
const phone=process.env.VP==='phone';const T=phone?'phone: ':'laptop: ';
const o=phone?{...L.devices['iPhone 13']}:{viewport:{width:1366,height:900}};
const c=await b.newContext({...o,ignoreHTTPSErrors:true});const p=await c.newPage();
const asked=[],bad=[],errs=[];p.on('pageerror',e=>errs.push(String(e)));
p.on('request',r=>{if(/\/d-[a-z-]+\.webp/.test(r.url()))asked.push(r.url().split('/').pop());});
p.on('requestfailed',r=>{if(/\.(webp|jpe?g|png)/.test(r.url()))bad.push(r.url().split('/').pop());});
p.on('response',r=>{if(/\.(webp|jpe?g|png)/.test(r.url())&&r.status()>=400)bad.push(r.status()+' '+r.url().split('/').pop());});
await p.goto((process.env.URL||'http://localhost:8765').replace(/\/index\.html$/,'')+'/');await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('#landing .hp-acc').scrollIntoView({block:'center'}));
/* every card in turn (hover / scroll) so lazy photos load */
const n=await p.evaluate(()=>document.querySelectorAll('#landing .hp-acc-i').length);ok(n===7,T+'7 city cards ('+n+')');
for(let i=0;i<n;i++){await p.evaluate(i=>{const a=document.querySelector('#landing .hp-acc'),f=a.children[i];a.scrollLeft=f.offsetLeft-a.offsetLeft;},i);
 if(!phone)await p.hover('#landing .hp-acc-i:nth-child('+(i+1)+')');await p.waitForFunction(i=>{const m=document.querySelectorAll('#landing .hp-acc-i img')[i];return m.complete&&m.naturalWidth>0;},i,{timeout:10000}).catch(()=>{});await p.waitForTimeout(200);}
await p.waitForFunction(()=>[...document.querySelectorAll('#landing .hp-acc-i img')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:10000}).catch(()=>{});await p.waitForTimeout(300);
const im=await p.evaluate(()=>[...document.querySelectorAll('#landing .hp-acc-i img')].map(i=>({a:(i.getAttribute('src')||'none').slice(-22),c:i.complete,s:(i.currentSrc||i.src).split('/').pop(),w:i.naturalWidth,h:i.naturalHeight,ok:i.complete&&i.naturalWidth>0,cw:Math.round(i.getBoundingClientRect().width)})));
ok(im.every(x=>/-674\.webp$/.test(x.s)),T+'all cards use the 674px copies '+JSON.stringify(im.map(x=>x.s)));
ok(im.every(x=>x.ok&&x.w===674&&x.h===1012),T+'all 7 photos loaded at 674x1012 '+JSON.stringify(im.map(x=>x.w+'x'+x.h+(x.ok?'':' '+x.a+' '+x.c))));
ok(asked.every(u=>/-674\.webp$/.test(u)),T+'old 337px files not asked for '+JSON.stringify(asked.filter(u=>!/-674/.test(u))));
ok(bad.length===0,T+'no photo failed '+JSON.stringify(bad.slice(0,3)));
const sz=await p.evaluate(()=>[...document.querySelectorAll('#landing .hp-acc-i')].map(f=>Math.round(f.getBoundingClientRect().height)));
ok(sz.every(h=>h===(phone?320:340)),T+'cards keep their height '+JSON.stringify(sz));
if(phone){const dpr=await p.evaluate(()=>devicePixelRatio);ok(im.every(x=>x.w>=x.cw*dpr*0.95),T+'photo pixels >= 95% of shown width x screen ('+im[0].cw+'px x '+dpr+')');}
else ok(im.every(x=>x.w>=x.cw*1.6),T+'open card photo has >= 1.6x its shown width ('+Math.max(...im.map(x=>x.cw))+'px shown)');
if(process.env.SHOT){await p.evaluate(()=>{const a=document.querySelector('#landing .hp-acc');a.scrollLeft=0;a.scrollIntoView({block:'center'});});await p.waitForTimeout(900);
 await p.locator('#landing .hp-acc').screenshot({path:process.env.SHOT+'/acc_'+(phone?'phone':'laptop')+'.png'});}
ok(errs.length===0,T+'no page errors '+JSON.stringify(errs.slice(0,2)));
await c.close();await b.close();console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);})();
