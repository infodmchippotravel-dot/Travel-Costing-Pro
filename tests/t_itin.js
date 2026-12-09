const L=require('./lib');const out=[];const log=(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));
(async()=>{const b=await L.chromium.launch();
for(const [vn,o] of [['laptop',{viewport:{width:1366,height:900}}],['phone',{...L.devices['iPhone 13']}]]){
const A=await L.admin(b,o);const p=A.p;
await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);
const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
await f.fill('[data-f="client"]','Itin Client '+vn);await f.locator('[data-f="client"]').blur();
await f.fill('[data-f="start"]','2026-12-20');await f.locator('[data-f="start"]').dispatchEvent('change');await p.waitForTimeout(400);
await f.evaluate(()=>document.querySelector('[data-act="addDay"]').click());await p.waitForTimeout(500);
const days=await f.evaluate(()=>draft.days.length);
await f.evaluate(()=>document.querySelector('[data-act="openTour"]').click());await p.waitForTimeout(900);
const pop=await f.evaluate(()=>{const t=document.getElementById('tp');const r=t.getBoundingClientRect();return {open:getComputedStyle(t).display!=='none'&&r.height>0,items:document.querySelectorAll('#tpList [data-act="tpPick"]').length}});
await f.evaluate(()=>{const q=document.getElementById('tpQ');q.value='Coral';q.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForTimeout(500);
const tname=await f.evaluate(()=>{const x=document.querySelector('#tpList [data-act="tpPick"]');const t=x.innerText.split('\n')[0];x.click();return t;});await p.waitForTimeout(700);
const tour=await f.evaluate(()=>draft.days.map(d=>d.tour||d.t||'').join(' | '));
await f.evaluate(()=>document.querySelector('[data-act="save"]').click());await p.waitForTimeout(1500);
const list=await f.evaluate(()=>{var sl=document.getElementById('s-list');if(sl)sl.style.setProperty('display','block','important');return document.getElementById('list').innerText.replace(/\s+/g,' ').slice(0,160);});
await p.reload();await p.waitForTimeout(3000);await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);
const f2=p.frames().find(x=>/itinerary\.html/.test(x.url()));const list2=await f2.evaluate(()=>{var sl=document.getElementById('s-list');if(sl)sl.style.setProperty('display','block','important');return document.getElementById('list').innerText.replace(/\s+/g,' ').slice(0,160);});
log(vn,'days',days,'popup',pop,'picked',tname.slice(0,40),'| tour',tour.slice(0,80));
log(vn,'list after save:',list.replace(/\d{1,2}:\d\d/g,'T'));log(vn,'list after reload:',list2.replace(/\d{1,2}:\d\d/g,'T'));
log(vn,'errs',A.errs,'dialogs',A.dl);await A.ctx.close();}
console.log(out.join('\n'));await b.close();})();
