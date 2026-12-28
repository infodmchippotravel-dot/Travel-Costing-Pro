/* Build 110: audit Part 3 fixes, through real clicks.
   Money with paise shows 2 decimals; quantity 0 is not changed silently; a costing with no items asks before saving;
   past travel date, wrong currency code, currency change, same item twice and hotel nights longer than the trip give a note
   (the work is never blocked); My Lists: 📋 Copy opens a whole costing as a NEW costing, Sort + Travel date filter;
   the help chat still answers (old answer list removed). */
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
const W=+(process.env.W||1366),H=+(process.env.H||900);
const D=await L.admin(b,{viewport:{width:W,height:H}});const p=D.p;
const toasts=()=>p.evaluate(()=>[...document.querySelectorAll('#toastRegion .toast')].map(t=>t.textContent.trim()).join(' || '));
const clearT=()=>p.evaluate(()=>{const r=document.getElementById('toastRegion');if(r)r.innerHTML='';});
const cat=async c=>{await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();});await p.click(`.efc[data-cat=${c}]`);await p.waitForTimeout(400);};
const add=async()=>{await p.click('#efAdd');await p.waitForTimeout(900);};
const other=async(n,q,r,d)=>{await cat('other');if(d)await p.fill('#efDate',d);await p.fill('#efName',n);await p.fill('#efQty',String(q));await p.fill('#efRA',String(r));await add();};
await p.evaluate(()=>{showPage('dashboard');resetNewEntry();});await p.waitForTimeout(500);
await p.fill('#personName','Part Three Client');await p.dispatchEvent('#personName','input');
await p.evaluate(()=>{const d=document.getElementById('travelDate');d.value='2027-03-01';d.dispatchEvent(new Event('input',{bubbles:true}));});
await p.fill('#sheetNights','3');await p.dispatchEvent('#sheetNights','input');
/* 1 save with no items asks first; Cancel = nothing saved */
let n0=await p.evaluate(()=>savedCostings.length);
await p.evaluate(()=>{window.__c=window.confirm;window.__asked='';window.confirm=m=>{window.__asked=m;return false;};});
await p.locator('#ebSave, #sheetSaveBtn').filter({visible:true}).first().click();await p.waitForTimeout(900);
const asked=await p.evaluate(()=>window.__asked);await p.evaluate(()=>{window.confirm=window.__c;});
ok(/no items yet/.test(asked)&&await p.evaluate(()=>savedCostings.length)===n0,'save with 0 items asks first, Cancel saves nothing ('+asked.slice(0,40)+')');
/* 2 past travel date: a note */
await clearT();await p.click('#travelDate');await p.fill('#travelDate','2020-01-05');await p.locator('#travelDate').blur();await p.waitForTimeout(500);
ok(/in the past/.test(await toasts())&&await p.inputValue('#travelDate')==='2020-01-05','past travel date: note shown, the date is kept ('+await toasts()+')');
await p.click('#travelDate');await p.fill('#travelDate','2027-03-01');await p.locator('#travelDate').blur();await p.waitForTimeout(300);
await clearT();
/* 3 money with paise: 3 x 0.1 = 0.30 */
await other('Decimal test',3,0.1);
const tot=await p.evaluate(()=>document.getElementById('total').textContent.trim());
ok(/^0\.30$/.test(tot),'3 × 0.1 shows 0.30 (was 0.3): '+tot);
const bar=await p.evaluate(()=>window.hxFinalText());ok(bar==='0.30','total bar / quotation shows 0.30: '+bar);
ok(await p.evaluate(()=>hxMoney(1250))==='1,250'&&await p.evaluate(()=>hxMoney(1250.5))==='1,250.50','whole amounts unchanged (1,250), paise 2 decimals (1,250.50)');
/* 4 qty 0: said, not silent */
await cat('other');await clearT();await p.fill('#efName','Q0');await p.fill('#efQty','0');await p.locator('#efQty').blur();await p.waitForTimeout(400);
ok(await p.inputValue('#efQty')==='1'&&/changed to 1/.test(await toasts()),'qty 0 → 1 with a note ('+await toasts()+')');
await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();});
/* 5 same item twice */
await clearT();await other('Same thing',1,50,'2027-03-02');ok(!/twice/.test(await toasts()),'first "Same thing": no note');
await clearT();await other('Same thing',1,50,'2027-03-02');ok(/twice in this costing/.test(await toasts()),'second "Same thing": note "twice in this costing" ('+await toasts()+')');
ok(await p.evaluate(()=>services.filter(s=>s.name==='Same thing').length)===2,'both lines are kept (nothing blocked)');
/* 6 hotel nights longer than the trip */
await cat('hotel');await clearT();await p.fill('#efName','Long Hotel');await p.fill('#efNts','9');await p.dispatchEvent('#efNts','input');await p.fill('#efHA','1').catch(()=>{});await p.fill('#efHAR','1000').catch(()=>{});await add();
console.log('HOT',await p.evaluate(()=>JSON.stringify({e:(document.getElementById('efError')||{}).textContent,ci:document.getElementById('efCheckIn').value,co:document.getElementById('efCheckOut').value,ha:(document.getElementById('efHA')||{}).value,n:document.getElementById('sheetNights').value,h:services.filter(s=>s.type==='Hotel').map(s=>s.nights)})));ok(await p.evaluate(()=>services.some(s=>s.name==='Long Hotel'))&&/hotels have 9 nights but the trip has 3/.test(await toasts()),'hotel 9 nights on a 3-night trip: added + note ('+await toasts()+')');
/* 7 currency */
await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();});await p.keyboard.press('Escape');await p.waitForTimeout(400);await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Close|Done)$/.test(b.textContent.trim())&&b.closest('.hx1-pop'));if(x)x.click();});await p.waitForTimeout(400);
await clearT();await p.click('#currency');await p.fill('#currency','ABC123');await p.locator('#currency').blur();await p.waitForTimeout(400);
ok(/not a 3-letter code/.test(await toasts()),'currency ABC123: note ('+await toasts()+')');
await clearT();await p.click('#currency');await p.fill('#currency','THB');await p.locator('#currency').blur();await p.waitForTimeout(300);
await clearT();await p.click('#currency');await p.fill('#currency','inr');await p.locator('#currency').blur();await p.waitForTimeout(400);
ok(await p.inputValue('#currency')==='INR'&&/from THB to INR\. The prices are not converted/.test(await toasts()),'THB → inr: box says INR, note "prices are not converted" ('+await toasts()+')');
ok(await p.evaluate(()=>document.getElementById('currency').getAttribute('list')==='hxCurList'&&document.querySelectorAll('#hxCurList option').length>=10),'currency box offers a list of codes');
await p.click('#currency');await p.fill('#currency','THB');await p.locator('#currency').blur();await p.waitForTimeout(300);
/* 8 save (has items: no question) */
await p.evaluate(()=>{window.__asked='';const c=window.confirm;window.confirm=m=>{window.__asked=m;return c.call(window,m);};});
await p.locator('#ebSave, #sheetSaveBtn').filter({visible:true}).first().click();await p.waitForTimeout(1500);
ok(!/no items/.test(await p.evaluate(()=>window.__asked))&&await p.evaluate(()=>savedCostings.some(r=>r.name==='Part Three Client')),'costing with items saves without the question');
const orig=await p.evaluate(()=>{const r=savedCostings.find(r=>r.name==='Part Three Client');return {id:r.id,no:r.costingNumber,n:r.services.length,cur:r.currency};});
/* 9 a second costing in the past (for sort / filter) */
await p.evaluate(()=>{resetNewEntry();const f=document.getElementById('personName');f.value='Aaron Past Trip';f.dispatchEvent(new Event('input',{bubbles:true}));const d=document.getElementById('travelDate');d.value='2025-06-10';d.dispatchEvent(new Event('input',{bubbles:true}));});
await other('Past item',1,999);
await p.locator('#ebSave, #sheetSaveBtn').filter({visible:true}).first().click();await p.waitForTimeout(1500);
/* 10 My Lists: copy */
await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(700);
const rowH=await p.evaluate(()=>[...document.querySelectorAll('#mlCostList .ml-row')].map(r=>Math.round(r.getBoundingClientRect().height)));
const btn=p.locator(`#mlCostList [data-ml-cost=copy][data-id="${orig.id}"]`);
ok(await btn.count()===1&&await btn.isVisible(),'📋 Copy button on each costing row');
const acts=await p.evaluate(id=>{const a=document.querySelector(`#mlCostList [data-ml-cost=copy][data-id="${id}"]`).closest('.ml-acts');const bs=[...a.querySelectorAll('button')].map(x=>x.getBoundingClientRect());return {lines:new Set(bs.map(r=>Math.round(r.top))).size};},orig.id);
ok(W<700||acts.lines===1,'row buttons stay on one line ('+acts.lines+' line(s), row heights '+rowH.join('/')+')');
await clearT();await btn.click();await p.waitForTimeout(1200);
const cp=await p.evaluate(()=>({page:(document.querySelector('.page.active')||{}).id,name:document.getElementById('personName').value,n:services.length,id:currentCostingId,no:document.getElementById('costingNumberField').value}));
ok(cp.page==='dashboard'&&cp.name==='Part Three Client'&&cp.n===orig.n&&cp.id===null,'Copy opens a NEW costing with the same client + '+orig.n+' items ('+JSON.stringify(cp)+')');
ok(cp.no&&cp.no!==orig.no,'the copy gets a new number ('+cp.no+', original '+orig.no+')');
ok(/is open as a NEW costing/.test(await toasts()),'note: "is open as a NEW costing"');
await p.fill('#personName','Part Three Copy');await p.dispatchEvent('#personName','input');
await p.locator('#ebSave, #sheetSaveBtn').filter({visible:true}).first().click();await p.waitForTimeout(1500);
const after=await p.evaluate(o=>{const a=savedCostings.find(r=>r.id===o.id),c=savedCostings.find(r=>r.name==='Part Three Copy');return {aN:a&&a.services.length,aName:a&&a.name,aNo:a&&a.costingNumber,c:!!c,cN:c&&c.services.length,cNo:c&&c.costingNumber,same:c&&a&&c.id!==a.id};},orig);
ok(after.c&&after.same&&after.cN===orig.n&&after.cNo!==orig.no,'copy saved as its own costing ('+after.cNo+', '+after.cN+' items)');
ok(after.aName==='Part Three Client'&&after.aN===orig.n&&after.aNo===orig.no,'the original costing is unchanged ('+after.aNo+' '+after.aName+')');
/* 11 sort + travel-date filter */
await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(700);
const names=()=>p.evaluate(()=>[...document.querySelectorAll('#mlCostList .ml-nm')].map(x=>x.textContent.trim()));
const def=await names();
await p.selectOption('#mlCostSort','name');await p.waitForTimeout(400);const byName=await names();
ok(byName[0]==='Aaron Past Trip'&&JSON.stringify(byName)===JSON.stringify(byName.slice().sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'}))),'Sort: Client name A–Z ('+byName.join(', ')+')');
await p.selectOption('#mlCostSort','trip');await p.waitForTimeout(400);const byTrip=await names();ok(byTrip[0]==='Aaron Past Trip','Sort: travel date soonest first ('+byTrip.join(', ')+')');
await p.selectOption('#mlCostSort','');await p.waitForTimeout(300);ok(JSON.stringify(await names())===JSON.stringify(def),'Sort back to "Newest first" = the old order');
await p.selectOption('#mlCostWhen','past');await p.waitForTimeout(400);let f=await names();ok(f.length===1&&f[0]==='Aaron Past Trip','Travel date: Past trips ('+f.join(', ')+')');
await p.selectOption('#mlCostWhen','up');await p.waitForTimeout(400);f=await names();ok(f.length>=2&&!f.includes('Aaron Past Trip'),'Travel date: Upcoming trips ('+f.join(', ')+')');
await p.fill('#mlCostSearch','Aaron');await p.waitForTimeout(500);
ok(/No costing matches/.test(await p.evaluate(()=>document.getElementById('mlCostList').textContent))&&await p.locator('[data-ml-allwhen]').isVisible(),'search + filter with no result: message + "Show all dates"');
await p.click('[data-ml-allwhen]');await p.waitForTimeout(400);f=await names();ok(f.length===1&&f[0]==='Aaron Past Trip'&&await p.inputValue('#mlCostWhen')==='','"Show all dates" brings it back');
await p.fill('#mlCostSearch','');await p.waitForTimeout(400);
/* 12 help chat still answers (old answer list removed) */
const ans=await p.evaluate(()=>{chatbotLang='en';return String(window.chatbotMatch('how do I save a costing'));});
ok(/Save/i.test(ans)&&!/Google|email/i.test(ans.replace(/info@hippotravel\.in/g,'')),'help chat answers "how do I save a costing": '+ans.replace(/<[^>]+>/g,'').slice(0,80));
ok(!D.errs.length,'no page errors '+D.errs.join(' | '));
console.log('\n'+pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})().catch(e=>{console.log('FAIL  script error '+e.message);process.exit(1);});
