/* Saved Rates are the only source of prices for a new costing.
   Admin adds a SIC transfer, an entry ticket and a meal on the Saved Rates page, then:
   1. each category in the costing form takes exactly the saved price (boxes locked),
   2. transfers: the person chooses the vehicle (nothing is chosen by itself); the saved price of that vehicle is used,
   3. adult / child prices are not divided by the number of people,
   4. the Use button on Saved Rates opens the costing with that item chosen,
   5. a saved costing keeps its prices when the admin changes the rate later; a new costing gets the new rate,
   6. a rate with no price says so and is not added,
   7. a normal user cannot add, change or delete saved rates.
   Prints PASS / FAIL lines and a summary. */
const L=require('./lib');
const W=+(process.env.W||1366),H=+(process.env.H||768);
let F=0,P=0;const ok=(c,m)=>{if(c){P++;console.log('PASS',m);}else{F++;console.log('FAIL',m);}};
(async()=>{const b=await L.chromium.launch();const D=await L.admin(b,{viewport:{width:W,height:H}});const p=D.p;
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const tab=async t=>{await p.evaluate(()=>showPage('rates'));await p.waitForTimeout(500);await p.click('#ratesTab-'+t);await p.waitForTimeout(400);};
const setv=async(id,v)=>{await p.fill('#'+id,String(v));await p.dispatchEvent('#'+id,'input');};
/* ---- admin adds rates ---- */
await tab('sc');await setv('scAdminName','Test SIC Tour');await setv('scAdminRate',500);await setv('scAdminChildRate',300);await p.click('#scAdminSave');await p.waitForTimeout(600);
await tab('tk');await setv('ticketName2','Test Ticket');await setv('ticketPrice2',800);await setv('ticketChildRate2',400);await p.click('#saveTicket2Btn');await p.waitForTimeout(600);
await tab('ml');await setv('mlName','Test Lunch');await setv('mlA',250);await setv('mlC',150);await p.click('#mlSave');await p.waitForTimeout(600);
await tab('tk');await setv('ticketName2','Test No Price');await setv('ticketChildRate2',0);await p.click('#saveTicket2Btn');await p.waitForTimeout(600);
const noPriceSaved=await p.evaluate(()=>{const t=JSON.parse(localStorage.getItem('travelTickets')||'{}');return Object.keys(t).includes('Test No Price');});
const cnt=await p.evaluate(()=>['sc','tk','ml'].map(t=>(document.querySelector('#ratesTab-'+t+' .rt-n')||{}).textContent).join(','));
ok(/^1,[12],1$/.test(cnt),'admin added 1 SIC, ticket(s), 1 meal ('+cnt+')');
/* every tab's Save button looks the same (owner, 18 Dec 2026: Entry Ticket had a gold Save, the others green) */
const looks=[];for(const [t,id] of [['tr','saveTransferBtn'],['sc','scAdminSave'],['tk','saveTicket2Btn'],['ml','mlSave']]){await tab(t);looks.push(await p.evaluate(id=>{const e=document.getElementById(id);if(!e)return id+':none';const c=getComputedStyle(e);return c.backgroundImage+'|'+c.backgroundColor+'|'+c.color;},id));}
ok(new Set(looks).size===1,'every Saved Rates tab has the same Save button colour (colours found: '+new Set(looks).size+')');

/* ---- costing: each category takes the saved price ---- */
await p.evaluate(()=>{showPage('dashboard');if(window.resetNewEntry)resetNewEntry();});await p.waitForTimeout(600);
if(!await p.isVisible('#personName'))await p.click('.hx1-dsum button').catch(()=>{});
await setv('personName','Rates Test');await p.fill('#travelDate','2027-02-10');await p.dispatchEvent('#travelDate','change');
await setv('dashAdults',2);await p.dispatchEvent('#dashAdults','change');await setv('dashChildren',1);await p.dispatchEvent('#dashChildren','change');await p.waitForTimeout(300);
if(await p.isVisible('.hx1-dpop-x'))await p.click('.hx1-dpop-x');
const cat=async c=>{await p.click(`#dashboard .efc[data-cat=${c}]`);await p.waitForTimeout(400);};
const pick=async(id,t)=>p.evaluate(([id,t])=>{const s=document.getElementById(id);const o=[...s.options].find(o=>o.text.includes(t));if(!o)return null;s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return o.text;},[id,t]);
/* the new line: lines are kept in date order, so it is found by comparing before / after (not taken from the end) */
const add=async()=>{await p.evaluate(()=>{window.__before=services.slice();});await p.click('#efAdd');await p.waitForTimeout(700);return p.evaluate(()=>{const nw=services.filter(s=>!window.__before.includes(s));return {n:nw.length,err:(document.getElementById('efError')||{}).textContent||'',s:nw[0]||services[services.length-1]};});};
const boxes=()=>p.evaluate(()=>({a:document.getElementById('efRA').value,c:document.getElementById('efRC').value,ra:document.getElementById('efRA').readOnly,rc:document.getElementById('efRC').readOnly}));

await cat('sic');ok(!!await pick('efPick','Test SIC Tour'),'SIC: saved item in the list');
let bx=await boxes();ok(bx.a==='500'&&bx.c==='300'&&bx.ra&&bx.rc,'SIC: adult 500 / child 300 filled from Saved Rates and locked '+JSON.stringify(bx));
await p.fill('#efDate','2027-02-11');let r=await add();
ok(r.n===1&&r.s.adultPrice===500&&r.s.childPrice===300&&r.s.adultQty===2&&r.s.childQty===1,'SIC: line 2×500 + 1×300 '+JSON.stringify({a:r.s&&r.s.adultPrice,c:r.s&&r.s.childPrice,q:[r.s&&r.s.adultQty,r.s&&r.s.childQty],err:r.err}));
ok(await p.evaluate(()=>lineTotal(services.find(s=>/Test SIC Tour/.test(s.name))))===1300,'SIC: total 1300 (not divided by people)');

await cat('ticket');ok(!!await pick('efPick','Test Ticket'),'Ticket: saved item in the list');
bx=await boxes();ok(bx.a==='800'&&bx.c==='400'&&bx.ra&&bx.rc,'Ticket: adult 800 / child 400 filled and locked '+JSON.stringify(bx));
await p.fill('#efDate','2027-02-12');r=await add();
ok(r.n===1&&await p.evaluate(()=>lineTotal(services.find(s=>/Test Ticket/.test(s.name))))===2000,'Ticket: 2×800 + 1×400 = 2000 '+JSON.stringify({err:r.err}));

await cat('meal');ok(!!await pick('efPick','Test Lunch'),'Meal: saved item in the list');
bx=await boxes();ok(bx.a==='250'&&bx.c==='150'&&bx.ra&&bx.rc,'Meal: adult 250 / child 150 filled and locked '+JSON.stringify(bx));
await p.fill('#efDate','2027-02-12');r=await add();
ok(r.n===1&&await p.evaluate(()=>lineTotal(services.find(s=>/Test Lunch/.test(s.name))))===650,'Meal: 2×250 + 1×150 = 650 '+JSON.stringify({err:r.err}));

/* transfer: the person chooses the vehicle */
await cat('transfer');const tn=await pick('efPick','Phuket Airport - Krabi Hotel');ok(!!tn,'Transfer: saved item in the list');
const veh=await p.evaluate(()=>['car','suv','van'].map(k=>k+'='+(document.getElementById('efV_'+k).value||'0')).join(' '));
ok(veh==='car=0 suv=0 van=0','Transfer: no vehicle is chosen by itself ('+veh+')');
await p.fill('#efDate','2027-02-13');r=await add();
ok(r.n===0&&/choose the vehicle/i.test(r.err),'Transfer: without a vehicle it asks to choose one ('+r.err.trim().slice(0,60)+')');
await p.click('#efV_suv');await p.keyboard.type('1');r=await add();
ok(r.n===1&&r.s.price===2000,'Transfer: 1 SUV typed → saved SUV price 2000 used ('+(r.s&&r.s.price)+' '+(r.s&&r.s.vehicle)+')');
const rule=await p.evaluate(()=>[1,2,3,4,5,8].map(n=>n+':'+vehicleForPax(n)).join(' '));
ok(rule==='1:car 2:car 3:suv 4:suv 5:van 8:van','vehicle rule 1-2 Car, 3-4 SUV, 5+ Van ('+rule+')');

/* a rate with no adult price */
if(noPriceSaved){await cat('ticket');await pick('efPick','Test No Price');await p.fill('#efDate','2027-02-12');r=await add();
  ok(r.n===0&&/no adult price|not available/i.test(r.err),'Ticket with no price: not added, message shown ('+r.err.trim().slice(0,90)+')');}
else ok(true,'admin cannot save a ticket without a price (nothing to add)');

/* ---- save, then admin changes the ticket price ---- */
const total1=await p.evaluate(()=>services.reduce((s,x)=>s+lineTotal(x),0));
await p.fill('#sheetMargin','0');await p.dispatchEvent('#sheetMargin','input');
await p.locator('#ebSave, button:has-text("Save Complete Costing")').filter({visible:true}).first().click();await p.waitForTimeout(1500);
const saved=await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('travelSavedCostings')||'[]');const r=a.find(x=>x.name==='Rates Test');return r?{id:r.id,n:(r.services||[]).length}:null;});
ok(saved&&saved.n===4,'costing saved with 4 lines '+JSON.stringify(saved));
await tab('tk');
const ek=await p.evaluate(()=>{const b=document.querySelector('[data-rate-edit="tk"][data-key="Test Ticket"]');if(b){b.click();return true;}return false;});
await p.waitForTimeout(400);if(ek){await setv('ticketPrice2',900);await p.click('#saveTicket2Btn');await p.waitForTimeout(600);}
const nt=await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('travelTickets')||'{}')['Test Ticket']));ok(/900/.test(nt||''),'admin changed Test Ticket adult price to 900 ('+nt+')');
const old=await p.evaluate(id=>{const a=JSON.parse(localStorage.getItem('travelSavedCostings')||'[]');const r=a.find(x=>x.id===id);const t=(r.services||[]).find(s=>/Test Ticket/.test(s.name));return t?t.adultPrice:null;},saved&&saved.id);
ok(old===800,'the saved costing still has the old ticket price 800 ('+old+')');
await p.evaluate(id=>{if(typeof window.loadCosting==='function')loadCosting(id);},saved&&saved.id);await p.waitForTimeout(1200);
const reopened=await p.evaluate(()=>{const t=services.find(s=>/Test Ticket/.test(s.name));return {a:t&&t.adultPrice,tot:services.reduce((s,x)=>s+lineTotal(x),0)};});
ok(reopened.a===800&&reopened.tot===total1,'opening the saved costing: price 800, total unchanged '+JSON.stringify(reopened)+' was '+total1);
/* new costing takes the new price */
await p.evaluate(()=>{showPage('dashboard');if(window.resetNewEntry)resetNewEntry();});await p.waitForTimeout(600);
if(await p.isVisible('.hx1-dpop-x'))await p.click('.hx1-dpop-x');
await cat('ticket');await pick('efPick','Test Ticket');bx=await boxes();
ok(bx.a==='900','a new costing takes the new price 900 ('+bx.a+')');

/* ---- Use button on Saved Rates ---- */
await tab('ml');
await p.evaluate(()=>{const b=document.querySelector('[data-ml-use="Test Lunch"]');if(b)b.click();});await p.waitForTimeout(900);
const used=await p.evaluate(()=>({page:(document.querySelector('section.page.active')||{}).id,cat:document.getElementById('efCat').value,pick:(document.getElementById('efPick').selectedOptions[0]||{}).text,a:document.getElementById('efRA').value}));
ok(used.page==='dashboard'&&used.cat==='meal'&&/Test Lunch/.test(used.pick||'')&&used.a==='250','Use on a meal opens the costing with it chosen '+JSON.stringify(used));

/* ---- Delete names the item, removes it, says so ---- */
await tab('sc');
await p.evaluate(()=>{const b=document.querySelector('[data-rate-del][data-key="Test SIC Tour"]');if(b)b.click();});await p.waitForTimeout(700);
const dlg=D.dl.filter(x=>/Test SIC Tour/.test(x)).pop()||'';
const gone=await p.evaluate(()=>!Object.keys(JSON.parse(localStorage.getItem('travelOtherTransfers')||'{}')).includes('Test SIC Tour'));
ok(/Delete .*Test SIC Tour/.test(dlg)&&gone,'Delete asks with the item name and removes it ('+dlg.slice(0,60)+')');
ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
await D.ctx.close();

/* ---- normal user ---- */
const U=await L.fresh(b,{viewport:{width:W,height:H}});const q=U.p;const lg=await L.signup(U,'Rate User','9800011122');
await q.evaluate(()=>showPage('rates'));await q.waitForTimeout(900);
const u=await q.evaluate(()=>{const v=e=>!!(e&&e.offsetParent);return {page:(document.querySelector('section.page.active')||{}).id,add:v(document.getElementById('saveTransferBtn')),edit:[...document.querySelectorAll('[data-rate-edit],[data-rate-del]')].filter(v).length,admin:typeof isAdminSession==='function'&&isAdminSession()};});
ok(!u.admin&&!u.add&&u.edit===0,'normal user: no Add / Edit / Delete on Saved Rates '+JSON.stringify(u)+' login '+JSON.stringify(lg));
await q.evaluate(()=>{showPage('dashboard');});await q.waitForTimeout(600);
await q.click('#dashboard .efc[data-cat=transfer]').catch(()=>{});await q.waitForTimeout(300);
const ul=await q.evaluate(()=>{const s=document.getElementById('efPick');const o=[...s.options].find(o=>o.value&&o.value!=='__custom__');if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));}const ra=document.getElementById('efRA');return {has:!!o,locked:['car','suv','van'].every(k=>{const e=document.getElementById('efV_'+k);return !e||!e.offsetParent||e.type==='number';})};});
ok(ul.has,'normal user: the admin\'s saved transfers are in the costing list');
await U.ctx.close();
console.log(`rates ${W}x${H}: ${P} passed, ${F} failed`);await b.close();})();
