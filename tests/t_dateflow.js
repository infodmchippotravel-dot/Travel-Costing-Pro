/* Dates on the new costing page, through the real buttons: a new item gets the trip date, the hotel stay follows the nights,
   Costing details and the quotation stay in date order, changing the travel date (in the form or from the quotation ✎)
   moves every date by the same days, a changed item date re-sorts the list. */
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
const W=+(process.env.W||1366);const big=W>=1000;
const D=await L.admin(b,{viewport:{width:W,height:900}});const p=D.p;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await L.newCosting(p,'');await p.waitForTimeout(600);
const T=W+': ';
const open=async()=>{if(!big)await p.evaluate(()=>window.hxDayPlan&&hxDayPlan.open(null));await p.waitForTimeout(400);};
const closeForm=async()=>{await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();window.hxDayPlan&&hxDayPlan.close();});await p.waitForTimeout(300);};
const add=async()=>{await p.click('#efAdd');await p.waitForTimeout(900);};
const svc=()=>p.evaluate(()=>services.filter(s=>!s.linked).map(s=>({n:s.name.split(' • ')[0],d:s.date||'',ci:s.checkIn||'',co:s.checkOut||''})));
const listOrder=()=>p.evaluate(()=>[...document.querySelectorAll('#stmtBody tr[data-i]:not(.is-linked)')].map(r=>r.querySelector('.c-det b').textContent.trim()));
const prevOrder=()=>p.evaluate(()=>[...document.querySelectorAll('#livePreview tr[data-lp-i]')].map(r=>r.querySelector('b').textContent.trim()));
const sorted=a=>a.every((x,i)=>i===0||a[i-1].d<=x.d);
await p.fill('#personName','Date Family');
await p.fill('#dashAdults','2');await p.dispatchEvent('#dashAdults','input');
await p.fill('#travelDate','2027-03-01');await p.dispatchEvent('#travelDate','input');await p.dispatchEvent('#travelDate','change');
await p.fill('#sheetNights','4');await p.dispatchEvent('#sheetNights','input');await p.dispatchEvent('#sheetNights','change');await p.waitForTimeout(400);

/* the Add form already open takes a newly typed travel date (before any tile is clicked) */
if(big){await p.evaluate(()=>{document.getElementById('efDate').value='2026-12-20';});await p.click('#travelDate',{position:{x:14,y:20}});await p.keyboard.type('03012027',{delay:50});await p.keyboard.press('Tab');await p.waitForTimeout(900);
 ok(await p.inputValue('#efDate')==='2027-03-01',T+'Add form date follows the typed travel date ('+await p.inputValue('#efDate')+')');}
/* a new item gets the trip's first date by itself */
await open();await p.click('.efc[data-cat=ctransfer]');await p.waitForTimeout(400);
ok(await p.inputValue('#efDate')==='2027-03-01',T+'new item: date filled with the travel date (1 Mar)');
await p.fill('#efName','Airport - Hotel');await p.fill('#efA','2');await p.fill('#efRA','400');await add();
/* hotel: check-in = travel date, check-out = + nights */
await open();await p.click('.efc[data-cat=hotel]');await p.waitForTimeout(400);
ok(await p.inputValue('#efCheckIn')==='2027-03-01'&&await p.inputValue('#efCheckOut')==='2027-03-05',T+'hotel: check-in 1 Mar, check-out 5 Mar (4 nights) by itself ('+await p.inputValue('#efCheckIn')+' → '+await p.inputValue('#efCheckOut')+')');
await p.fill('#efName','Sea View');await p.fill('#efHA','2');await p.fill('#efHAR','3000');await add();
/* two services typed out of order: 4 Mar first, then 2 Mar */
for(const [nm,d] of [['Phi Phi tour','2027-03-04'],['City tour','2027-03-02']]){
  await open();await p.click('.efc[data-cat=cservice]');await p.waitForTimeout(400);
  await p.fill('#efName',nm);await p.fill('#efDate',d);await p.fill('#efA','2');await p.fill('#efRA','1000');await add();
}
await closeForm();
let s=await svc();
ok(s.length===4,T+'4 items added ('+s.map(x=>x.n+' '+x.d).join(', ')+')');
ok(sorted(s),T+'items kept in date order: '+s.map(x=>x.n+' '+x.d.slice(5)).join(' · '));
const lo=await listOrder();
if(!big){await p.click('#cwTabPv');await p.waitForTimeout(500);}
const po=await prevOrder();
ok(JSON.stringify(lo)===JSON.stringify(s.map(x=>x.n))&&JSON.stringify(po)===JSON.stringify(lo),T+'Costing details and the quotation show the same date order: '+po.join(' · '));
const qd=await p.evaluate(()=>[...document.querySelectorAll('#livePreview tr[data-lp-i]')].map(r=>r.children[2].textContent.trim()));
ok(qd.join(',')==='1 Mar,1 Mar,2 Mar,4 Mar',T+'quotation shows each date: '+qd.join(', '));
if(!big){await p.click('#cwTabEd');await p.waitForTimeout(400);}

/* travel date typed in the form: 1 Mar → 5 Mar moves everything by 4 days */
await p.click('#travelDate',{position:{x:14,y:20}});await p.keyboard.type('03052027',{delay:60});await p.waitForTimeout(1200);await p.keyboard.press('Tab');await p.waitForTimeout(500);
s=await svc();
const exp1={'Airport - Hotel':'2027-03-05','Sea View':'2027-03-05','City tour':'2027-03-06','Phi Phi tour':'2027-03-08'};
ok(s.every(x=>x.d===exp1[x.n]),T+'travel date 1 → 5 Mar: every item moved 4 days ('+s.map(x=>x.n+' '+x.d.slice(5)).join(' · ')+')');
const h=s.find(x=>x.n==='Sea View');
ok(h&&h.ci==='2027-03-05'&&h.co==='2027-03-09',T+'hotel stay moved too: '+(h&&h.ci)+' → '+(h&&h.co));
ok(sorted(s),T+'still in date order');

const one=await p.evaluate(()=>document.documentElement.classList.contains('hx1'));
if(one){
/* one-screen: ✎ date in the quotation goes to the travel date on the left; changing it there moves everything */
await p.click('#livePreview [data-lp-ed="date"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='travelDate')&&await p.evaluate(()=>{const e=document.getElementById('lpEd');return !e||e.hidden;}),T+'✎ Travel date in the quotation: the cursor goes to Travel date on the left (build 105)');
await p.keyboard.type('03102027',{delay:50});await p.waitForTimeout(1200);await p.keyboard.press('Tab');await p.waitForTimeout(800);
s=await svc();
const exp2={'Airport - Hotel':'2027-03-10','Sea View':'2027-03-10','City tour':'2027-03-11','Phi Phi tour':'2027-03-13'};
ok(await p.inputValue('#travelDate')==='2027-03-10'&&s.every(x=>x.d===exp2[x.n]),T+'travel date changed via the quotation ✎: form says 10 Mar and every item moved 5 days ('+s.map(x=>x.n+' '+x.d.slice(5)).join(' · ')+')');
const qd2=await p.evaluate(()=>[...document.querySelectorAll('#livePreview tr[data-lp-i]')].map(r=>r.children[2].textContent.trim()));
ok(qd2.join(',')==='10 Mar,10 Mar,11 Mar,13 Mar',T+'quotation dates follow: '+qd2.join(', '));
}else{
/* travel date changed from the quotation ✎: 5 Mar → 10 Mar */
if(!big){await p.click('#cwTabPv');await p.waitForTimeout(500);}
await p.click('#livePreview [data-lp-ed="date"]');await p.waitForTimeout(500);
const dOk=await p.evaluate(()=>document.activeElement&&document.activeElement.id==='travelDate'&&!document.getElementById('dashboard').classList.contains('cw-prev'));const noEd=await p.evaluate(()=>{const e=document.getElementById('lpEd');return !e||e.hidden;});
await p.keyboard.type('03102027',{delay:50});await p.waitForTimeout(1200);await p.keyboard.press('Tab');await p.waitForTimeout(800);   /* build 105: ✎ puts the cursor in Travel date in the form */
s=await svc();
const exp2={'Airport - Hotel':'2027-03-10','Sea View':'2027-03-10','City tour':'2027-03-11','Phi Phi tour':'2027-03-13'};
ok(await p.inputValue('#travelDate')==='2027-03-10'&&s.every(x=>x.d===exp2[x.n]),T+'travel date changed from the quotation: form says 10 Mar and every item moved 5 days ('+s.map(x=>x.n+' '+x.d.slice(5)).join(' · ')+')');
const qd2=await p.evaluate(()=>[...document.querySelectorAll('#livePreview tr[data-lp-i]')].map(r=>r.children[2].textContent.trim()));
ok(qd2.join(',')==='10 Mar,10 Mar,11 Mar,13 Mar',T+'quotation dates follow: '+qd2.join(', '));
ok(dOk&&noEd,T+'✎ Travel date in the quotation: the form (Costing editor) opens with the cursor in Travel date, no small window (build 105)');
}
if(!big){await p.click('#cwTabEd');await p.waitForTimeout(400);}

/* one item's date changed in Costing details: Phi Phi 13 → 10 Mar → it moves up */
const sel=big?'#stmtBody':'#stmtBody';
const moved=await p.evaluate(()=>{const i=services.findIndex(x=>/Phi Phi/.test(x.name));const inp=document.querySelector('#stmtBody tr[data-i="'+i+'"] .st-date');if(!inp)return false;inp.value='2027-03-10';inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));return true;});
await p.waitForTimeout(1000);
s=await svc();
ok(moved&&s.find(x=>x.n==='Phi Phi tour').d==='2027-03-10'&&sorted(s),T+'date changed in Costing details: Phi Phi now 10 Mar and the list re-sorted ('+s.map(x=>x.n+' '+x.d.slice(5)).join(' · ')+')');
if(big){
  /* an item's date changed from the quotation ✎ (edit opens on the right) */
  const i=await p.evaluate(()=>services.findIndex(x=>/City tour/.test(x.name)));
  await p.click('#livePreview tr[data-lp-i="'+i+'"] [data-lp-item]');await p.waitForTimeout(600);
  if(await p.evaluate(()=>document.documentElement.classList.contains('hx1'))){ /* one-screen: it opens in the form on the left */
    ok(/Save change/.test(await p.textContent('#efAdd'))&&await p.isVisible('#efDate'),T+'✎ an item in the quotation: it opens in the form on the left, its date is there (build 105)');
    await p.fill('#efDate','2027-03-12');await p.dispatchEvent('#efDate','change');await p.click('#efAdd');await p.waitForTimeout(1000);
  }else{await p.fill('#efDate','2027-03-12');await p.dispatchEvent('#efDate','change');await p.click('#efAdd');await p.waitForTimeout(1000);}   /* build 105: it opens in the form */
  s=await svc();
  ok(s.find(x=>x.n==='City tour').d==='2027-03-12'&&sorted(s)&&s[s.length-1].n==='City tour',T+'item date changed from the quotation: City tour 12 Mar, now last ('+s.map(x=>x.n+' '+x.d.slice(5)).join(' · ')+')');
  const po2=await prevOrder();ok(po2[po2.length-1]==='City tour',T+'quotation order follows: '+po2.join(' · '));
}
/* a copy keeps its date */
const n0=(await svc()).length;
await p.evaluate(()=>{const i=services.findIndex(x=>/Airport/.test(x.name));document.querySelector('[data-st-dup="'+i+'"]').click();});await p.waitForTimeout(800);
s=await svc();
ok(s.length===n0+1&&s.filter(x=>x.n==='Airport - Hotel').every(x=>x.d==='2027-03-10')&&sorted(s),T+'copy keeps the date and the order');
ok(!errs.length,T+'no page errors '+JSON.stringify(errs).slice(0,200));
console.log('RESULT',pass,'pass,',fail,'fail');await b.close();process.exit(fail?1:0);})();
