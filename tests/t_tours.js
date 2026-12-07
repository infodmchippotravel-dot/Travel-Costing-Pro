const L=require('./lib');(async()=>{const b=await L.chromium.launch();const A=await L.admin(b);const p=A.p;
await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);
const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
const titles=await f.evaluate(()=>PRESETS.map(x=>x.t));console.log('tours in picker',titles.length);
require('fs').writeFileSync(process.env.OUT,titles.join('\n')+'\n---HOTELS\n'+(await f.evaluate(()=>HOTELS.map(h=>h.n+' | '+h.r).join('\n'))));
await f.fill('[data-f="start"]','2026-12-20');await f.locator('[data-f="start"]').dispatchEvent('change');await p.waitForTimeout(300);
await f.evaluate(()=>document.querySelector('[data-act="openTour"]').click());await p.waitForTimeout(800);
for(const q of ['Yacht','Yatch','Sanctuary','Cabaret','Rabbit']){await f.evaluate(q=>{const e=document.getElementById('tpQ');e.value=q;e.dispatchEvent(new Event('input',{bubbles:true}));},q);await p.waitForTimeout(400);
 console.log('search',q.padEnd(9),'->',await f.evaluate(()=>[...document.querySelectorAll('#tpList [data-act="tpPick"] b')].map(b=>b.textContent).slice(0,3).join(' || ')));}
await f.evaluate(()=>{const e=document.getElementById('tpQ');e.value='Yacht Party Pattaya';e.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForTimeout(400);
await f.evaluate(()=>document.querySelector('#tpList [data-act="tpPick"]').click());await p.waitForTimeout(700);
console.log('day after pick:',await f.evaluate(()=>[...document.querySelectorAll('#daysBox textarea')].slice(0,3).map(t=>t.value.replace(/\s+/g,' ').slice(0,110)).join(' || ')));
await p.evaluate(()=>showPage('rates'));await p.waitForTimeout(800);await p.click('#ratesTab-tour');await p.waitForTimeout(1200);
console.log('rates tours tab:',await p.evaluate(()=>{const t=document.getElementById('tourList').innerText;return (t.match(/[^\n]*(Yacht|Yatch|Sanctuary|Cabaret)[^\n]*/g)||[]).slice(0,3).join(' || ')+' | count '+document.getElementById('ratesN-tour').textContent}));
console.log('errs',A.errs);await b.close();})();
