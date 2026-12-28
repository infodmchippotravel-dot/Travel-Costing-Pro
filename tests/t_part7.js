/* Build 113 (audit Part 7 fixes): Overview search results are not hidden behind the action cards; the result counts are the real
   counts + "See all N in My Lists"; Restore Backup refuses a .json that is not a backup; closing the chat puts the cursor back on a
   chat button; photo credits only for photos that are shown. W= H= (default 1366x900). */
const L=require('./lib');const fs=require('fs');const path=require('path');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
(async()=>{const b=await L.chromium.launch();const W=+process.env.W||1366,H=+process.env.H||900,ph=W<600;
const D=await L.admin(b,ph?{viewport:{width:W,height:H},isMobile:true,hasTouch:true}:{viewport:{width:W,height:H}});const p=D.p;const dl=[];p.on('dialog',d=>dl.push(d.message()));
await p.evaluate(()=>showPage('home'));await p.waitForTimeout(500);
const mt0=await p.evaluate(()=>getComputedStyle(document.querySelector('#home .big-actions')).marginTop);
for(let i=1;i<=9;i++){await p.evaluate(n=>{showPage('dashboard');if(window.resetNewEntry)resetNewEntry();const f=document.getElementById('personName');f.value=n;f.dispatchEvent(new Event('input',{bubbles:true}));const d=document.getElementById('travelDate');d.value='2026-12-20';d.dispatchEvent(new Event('input',{bubbles:true}));},'Pseven Client '+i);await p.waitForTimeout(300);
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#sheetSaveBtn, #saveCurrentCostingBtn, #ebSave, button')].find(x=>x.offsetParent&&(/^(sheetSaveBtn|saveCurrentCostingBtn|ebSave)$/.test(x.id)||/Save Complete Costing/.test(x.textContent)));b.click();});await p.waitForTimeout(1300);}
await p.evaluate(()=>showPage('home'));await p.waitForTimeout(500);
ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#home .big-actions')).marginTop)===mt0,'no search: action cards keep their place ('+mt0+')');
async function covered(q){await p.fill('#heroSearchInput',q);await p.waitForTimeout(900);await p.evaluate(()=>{const c=document.getElementById('homeSearchCard');const r=c.getBoundingClientRect();scrollBy(0,r.bottom-innerHeight+40);});await p.waitForTimeout(400);
 return p.evaluate(()=>{const c=document.getElementById('homeSearchCard');const cov=[];c.querySelectorAll('*').forEach(e=>{if(e.children.length||!e.textContent.trim()||!e.offsetParent)return;const r=e.getBoundingClientRect();const y=r.y+r.height/2;if(y<0||y>innerHeight)return;for(const x of [r.x+3,r.x+r.width/2]){const t=document.elementFromPoint(x,y);if(t&&!c.contains(t)&&!t.closest('.toast,.toast-msg,#toastWrap,[class*=toast],.topbar'))cov.push(e.textContent.trim().slice(0,25)+'<-'+String(t.className).slice(0,25));}});
  const a=document.querySelector('#home .big-actions').getBoundingClientRect(),r=c.getBoundingClientRect();return {cov,gap:Math.round(a.top-r.bottom)};});}
for(const q of ['Pseven','Pseven Client 3','zzqq']){const r=await covered(q);ok(r.cov.length===0&&r.gap>=0,'search "'+q+'": no result line under the action cards (gap '+r.gap+'px) '+JSON.stringify(r.cov.slice(0,3)));}
await p.fill('#heroSearchInput','Pseven');await p.waitForTimeout(900);
const s=await p.evaluate(()=>({h:[...document.querySelectorAll('#homeSearchCard .hs-grp')].map(e=>e.textContent).join('|'),rows:document.querySelectorAll('#homeSearchCard .hs-row').length,more:(document.querySelector('[data-hs-all="c"]')||{}).textContent||''}));
ok(/Costings \(9\)/.test(s.h)&&s.rows===6&&/See all 9 in My Lists/.test(s.more),'9 matches: heading (9), 6 rows, "See all 9 in My Lists" '+JSON.stringify(s));
await p.fill('#heroSearchInput','Pseven Client 3');await p.waitForTimeout(900);
ok(await p.evaluate(()=>!document.querySelector('[data-hs-all]')&&/Costings \(1\)/.test(document.getElementById('homeSearchCard').textContent)),'1 match: no "See all" button');
await p.fill('#heroSearchInput','Pseven');await p.waitForTimeout(900);await p.click('[data-hs-all="c"]');await p.waitForTimeout(1200);
const ml=await p.evaluate(()=>({pg:document.querySelector('.page.active').id,q:document.getElementById('mlCostSearch').value,n:[...document.querySelectorAll('#mlCostCol [data-ml-open], #mlCostCol .ml-row')].filter(e=>e.offsetParent&&/Pseven/.test(e.textContent)).length}));
ok(ml.pg==='mylists'&&ml.q==='Pseven'&&ml.n>=9,'"See all" opens My Lists searched for "Pseven" ('+JSON.stringify(ml)+')');
// backup restore
const tmp=path.join(__dirname,'out');fs.mkdirSync(tmp,{recursive:true});fs.writeFileSync(path.join(tmp,'p7_other.json'),'{"hello":1}');
await p.evaluate(()=>showPage('settings'));await p.waitForTimeout(600);const n0=await p.evaluate(()=>savedCostings.length);dl.length=0;let reload=false;p.once('load',()=>reload=true);
await p.setInputFiles('#backupSettingsCard input[type=file]',path.join(tmp,'p7_other.json'));await p.waitForTimeout(2500);
const said=dl.join(' ')+' '+await p.evaluate(()=>[...document.querySelectorAll('.toast-msg')].map(e=>e.textContent).join(' '));
ok(/not a Travel Pro backup/.test(said)&&!dl.some(m=>/Restore this backup|restored/.test(m))&&!reload&&await p.evaluate(()=>savedCostings.length)===n0,'other .json: "not a Travel Pro backup", no restore, no reload, costings kept '+JSON.stringify(said.slice(0,80)));
const [d]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>exportBackup())]);const bf=path.join(tmp,'p7_backup.json');await d.saveAs(bf);dl.length=0;
await p.setInputFiles('#backupSettingsCard input[type=file]',bf);await p.waitForTimeout(3000);
ok(dl.some(m=>/^Restore this backup\?/.test(m)),'a real backup still asks "Restore this backup?" '+JSON.stringify(dl.map(m=>m.slice(0,30))));
await p.waitForTimeout(2500);await p.waitForLoadState('load');await p.waitForTimeout(1500);
// chat close focus
const chatBtn=()=>p.evaluate(()=>{const a=document.activeElement;return !!a&&(a.id==='chatbotFab'||a.matches('.assist-btn[aria-controls="chatbotPanel"]'));});
await p.evaluate(()=>showPage('home'));await p.waitForTimeout(500);
const opener=await p.evaluate(()=>{const c=[document.getElementById('chatbotFab'),...document.querySelectorAll('.assist-btn[aria-controls="chatbotPanel"]')].find(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden');return c?(c.id?'#'+c.id:'.assist-btn[aria-controls="chatbotPanel"]>>visible=true'):null;});
await p.click(opener);await p.waitForTimeout(900);await p.click('.chatbot-close');await p.waitForTimeout(900);
ok(await p.evaluate(()=>!document.getElementById('chatbotPanel').classList.contains('show'))&&await chatBtn(),'chat × close: cursor back on a chat button ('+await p.evaluate(()=>document.activeElement.id||document.activeElement.className)+')');
await p.click(opener);await p.waitForTimeout(900);await p.keyboard.press('Escape');await p.waitForTimeout(900);
ok(await p.evaluate(()=>!document.getElementById('chatbotPanel').classList.contains('show'))&&await chatBtn(),'chat Esc close: cursor back on a chat button');
// credits
const cr=await p.evaluate(()=>{const h=document.body.innerHTML;return {gone:['Templo_Wat_Arun','Wat_Phra_Kaew','Maya_Bay','Railay,_Krabi','Banana_beach','Infinity_pools','Bangkok_along_the_Chao','Flying_to_LAX','In_flight_above'].filter(x=>h.indexOf(x)!==-1),keep:['Feeding_The_Tallest','Tiger_world','Chao-phraya-river-cruise','High-energy_cabaret','Sunset_with_yacht','hippotravel.in'].filter(x=>h.indexOf(x)===-1)};});
ok(!cr.gone.length&&!cr.keep.length,'photo credits: only photos that are shown '+JSON.stringify(cr));
ok(D.errs.length===0,'no page errors '+JSON.stringify(D.errs));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})().catch(e=>{console.log('FAIL script error '+e.message.slice(0,300));process.exit(1);});
