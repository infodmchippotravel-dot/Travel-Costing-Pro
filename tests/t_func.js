const L=require('./lib');const fs=require('fs');const out=[];const log=(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));
(async()=>{const b=await L.chromium.launch();
// ---- admin CRUD + Word + backup + delete + restore
const A=await L.admin(b);const p=A.p;
log('admin',A.login);
log('before',await p.evaluate(()=>savedCostings.length));
await L.newCosting(p,'Test Client');log('afterCreate',await p.evaluate(()=>savedCostings.map(c=>c.name+'|'+c.costingNumber)));
await p.evaluate(()=>{showPage('mylists',document.getElementById('navMyCostings'));});await p.waitForTimeout(600);
await p.evaluate(()=>{loadCosting(savedCostings[0].id);showPage('dashboard');});await p.waitForTimeout(800);
await p.evaluate(()=>{const f=document.getElementById('personName');f.value='Test Client 2';f.dispatchEvent(new Event('input',{bubbles:true}));services.push({name:'Airport to Hotel • Car',price:1200,type:'Other'});calculate();});
await p.locator('#ebSave, #sheetSaveBtn, #saveCurrentCostingBtn').filter({visible:true}).first().click();await p.waitForTimeout(1500);
log('afterUpdate',await p.evaluate(()=>savedCostings.map(c=>c.name+'|'+c.costingNumber+'|services '+(c.services||[]).length)));
await p.evaluate(()=>{loadCosting(savedCostings[0].id);showPage('pdf');});await p.waitForTimeout(900);
/* Extra (margin) must be typed before a download (0 is fine) */
await p.click('#marginAmount');await p.keyboard.press('Control+A');await p.keyboard.type('0');await p.waitForTimeout(200);
const [w]=await Promise.all([p.waitForEvent('download',{timeout:15000}).catch(e=>null),p.evaluate(()=>saveWORD())]);
if(w){const f=await w.path();const t=fs.readFileSync(f,'utf8');log('word',w.suggestedFilename(),t.includes('Test Client 2')?'hasName':'NO NAME',t.includes('Airport to Hotel')?'hasService':'NO SERVICE');}else log('word','NO DOWNLOAD');
await p.evaluate(()=>showPage('settings'));await p.waitForTimeout(700);
const [bk]=await Promise.all([p.waitForEvent('download',{timeout:15000}).catch(()=>null),p.evaluate(()=>exportBackup())]);
let bkPath=null;if(bk){bkPath=await bk.path();const j=JSON.parse(fs.readFileSync(bkPath,'utf8'));log('backup',bk.suggestedFilename().replace(/\d{4}-\d\d-\d\d/,'DATE'),Object.keys(j).join(','),(j.costings||[]).map(c=>c.name).join(','));}else log('backup','NO DOWNLOAD');
await p.evaluate(()=>showPage('mylists',document.getElementById('navMyCostings')));await p.waitForTimeout(600);
await p.evaluate(()=>deleteCosting(savedCostings[0].id));await p.waitForTimeout(1500);log('afterDelete',await p.evaluate(()=>savedCostings.length));
await p.evaluate(()=>showPage('settings'));await p.waitForTimeout(700);
if(bkPath){const jp=require('path').join(require('os').tmpdir(),'hippo_backup_test.json');fs.copyFileSync(bkPath,jp);await p.setInputFiles('input[type=file][onchange="importBackup(event)"]',jp);await p.waitForTimeout(3500);
 log('afterRestore',await p.evaluate(()=>{try{return JSON.parse(localStorage.getItem('travelSavedCostings')||'[]').map(c=>c.name)}catch(e){return 'err'}}));}
log('dialogs',A.dl.map(d=>d.replace(/\d+/g,'N')));log('errs',A.errs);await A.ctx.close();
// ---- number boxes (costing + itinerary)
const N=await L.admin(b);const q=N.p;await q.evaluate(()=>showPage('dashboard'));await q.waitForTimeout(700);
for(const v of ['-5','500','2.5','abc','4']){await q.fill('#dashAdults','');await q.locator('#dashAdults').pressSequentially(v).catch(()=>{});await q.locator('#dashAdults').blur();await q.waitForTimeout(400);
 log('adults',v,await q.evaluate(()=>[document.getElementById('dashAdults').value,document.getElementById('pax').value].join('/')));}
await q.locator('#dashAdults').click();await q.locator('#dashAdults').fill('3');await q.locator('[data-target="dashAdults"][data-step="1"]').click();await q.waitForTimeout(300);
log('plus button after 3',await q.evaluate(()=>document.getElementById('dashAdults').value+'/'+document.getElementById('pax').value));
await q.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await q.waitForTimeout(3500);
const f=q.frames().find(x=>/itinerary\.html/.test(x.url()));const ia=f.locator('input[aria-label="Adults"]');await ia.fill('-4');await ia.blur();await q.waitForTimeout(400);
log('itin adults -4',await ia.inputValue(),await f.evaluate(()=>draft.adults));
await ia.fill('5');await ia.blur();await q.waitForTimeout(300);log('itin adults 5',await ia.inputValue(),await f.evaluate(()=>draft.adults));
log('errs',N.errs);await N.ctx.close();
// ---- login validation
for(const [n,ph] of [['','9829011111'],['Amit Jain','123'],['Amit Jain','abcdefghij'],['<img src=x onerror=alert(1)>','9829011111'],['Amit Jain','   ']]){
 const D=await L.fresh(b);log('login',JSON.stringify(n),JSON.stringify(ph),await L.login(D,n,ph));await D.ctx.close();}
console.log(out.join('\n'));await b.close();})();
