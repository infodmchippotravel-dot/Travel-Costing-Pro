// The page must not shake (owner, 17 Dec 2026: "Costing page hile lgta hai ... screen hilne lgta hai").
// Each check watches the screen frame by frame and fails when something jumps that should stay still:
// 1) typing the client name: the Save button keeps its width (two scripts wrote two names and it changed every key)
// 2) the first typing shows "Cancel": the total does not jump to the left (1366)
// 3) choosing a service: the costing page changes its layout once, not twice (it waited 70 ms and jumped again)
// 4) phone: closing the "Add an item" window does not slide the whole page in again, the chat button does not slide
// 5) opening a page: nothing moves by itself after the page is shown, the chat button does not slide
// Prints "PASS ..." lines; run.sh counts them.
const L=require('./lib');
const FRAMES=()=>{window.__fr=[];window.__an=[];window.__tr=[];window.__ls=[];window.__la=[];window.__t0=performance.now();
 if(!window.__obs)try{window.__obs=1;new PerformanceObserver(l=>{for(const e of l.getEntries()){(e.sources||[]).forEach(x=>{if(x.node&&x.node.id)window.__la.push(x.node.id)});if(!e.hadRecentInput)window.__ls.push({t:e.startTime-window.__t0,v:e.value,src:(e.sources||[]).map(s=>s.node?(s.node.id||s.node.className||s.node.nodeName).toString().slice(0,30):'?').join(',')})}}).observe({type:'layout-shift'});}catch(e){}
 if(!window.__lis){window.__lis=1;document.addEventListener('animationstart',e=>{if(e.target.classList&&e.target.classList.contains('page'))window.__an.push(e.animationName)},true);
 document.addEventListener('transitionrun',e=>{const t=e.target;if(t.id==='chatbotFab'||(t.classList&&t.classList.contains('sfx-top')))window.__tr.push((t.id||'sfx-top')+':'+e.propertyName)},true);}
 const q=s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return '-';const r=e.getBoundingClientRect();return Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.width)+','+Math.round(r.height)};
 let n=0;const mc=new MessageChannel();mc.port1.onmessage=()=>{window.__fr.push({save:q('#ebSave'),label:q('#easyBar .eb-label'),layout:['#entryForm','#sheetStatement','#sheetTotals','#dashboard .page-header'].map(q).join(' ')})};
 (function t(){if(n++<150){mc.port2.postMessage(0);requestAnimationFrame(t)}})();};
const changes=a=>{let c=0;for(let i=1;i<a.length;i++)if(a[i]!==a[i-1])c++;return c};
const say=(ok,msg)=>console.log((ok?'PASS':'FAIL')+' '+msg);
(async()=>{const b=await L.chromium.launch();
 for(const W of [1366,1024]){
  const A=await L.admin(b,{viewport:{width:W,height:768}});const p=A.p;
  await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(1500);await p.keyboard.press('Escape');
  await p.evaluate(FRAMES);await p.locator('#personName').filter({visible:true}).first().click();await p.keyboard.type('Ravi Kumar',{delay:90});await p.waitForTimeout(800);
  let r=await p.evaluate(()=>window.__fr);const moved=await p.evaluate(()=>window.__la.filter(x=>x==='ebSave').length);
  say(changes(r.map(x=>x.save))===0&&moved===0,W+' typing the client name: Save button stays still (changes '+changes(r.map(x=>x.save))+', moved on screen '+moved+')');
  if(W===1366){
   say(changes(r.map(x=>x.label))===0,W+' Cancel shows up: the total does not move (changes '+changes(r.map(x=>x.label))+')');
   for(const cat of ['hotel','sic','other','transfer']){
    await p.evaluate(FRAMES);await p.locator('.efc[data-cat="'+cat+'"]').filter({visible:true}).first().click();await p.waitForTimeout(1200);
    r=await p.evaluate(()=>window.__fr);const c=changes(r.map(x=>x.layout));
    say(c<=1,W+' choosing '+cat+': the page changes its layout once (changes '+c+')');}
  }
  await p.context().close();}
 // phone: open the "Add an item" window, choose Hotel, close it
 const P=await L.admin(b,{...L.devices['iPhone 13']});const p=P.p;
 await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(1500);await p.keyboard.press('Escape');
 await p.locator('#dpAddAny').filter({visible:true}).first().click();await p.waitForTimeout(900);
 await p.locator('.efc[data-cat="hotel"]').filter({visible:true}).first().click();await p.waitForTimeout(900);
 await p.evaluate(FRAMES);await p.locator('#dpClose').filter({visible:true}).first().click();await p.waitForTimeout(1200);
 let r=await p.evaluate(()=>({an:window.__an,tr:window.__tr}));
 say(!r.an.length&&!r.tr.length,'phone closing "Add an item": page does not slide in again, buttons do not slide (animations '+JSON.stringify(r.an)+' slides '+JSON.stringify(r.tr)+')');
 await p.context().close();
 // opening pages
 for(const [name,vp] of [['1366',{viewport:{width:1366,height:768}}],['phone',{...L.devices['iPhone 13']}]]){
  const A=await L.admin(b,vp);const p=A.p;await p.waitForTimeout(1500);
  for(const pg of ['itinerary','dashboard','mylists','rates','settings']){
   await p.evaluate(FRAMES);await p.evaluate(x=>{window.__t0=1e9;showPage(x);requestAnimationFrame(()=>{window.__t0=performance.now();});},pg);   /* counted from the first frame of the new page: that frame is the page change itself */
   await p.waitForTimeout(1500);
   r=await p.evaluate(()=>({tr:window.__tr,late:window.__ls.filter(x=>x.t>40)}));
   const late=r.late.reduce((a,x)=>a+x.v,0);
   say(late<0.01&&!r.tr.length,name+' opening '+pg+': nothing moves by itself after it is shown (late shift '+late.toFixed(3)+(r.late.length?' by '+[...new Set(r.late.map(x=>x.src))].slice(0,3).join(' | '):'')+', chat button slides '+r.tr.length+')');}
  await p.context().close();}
 await b.close();})();
