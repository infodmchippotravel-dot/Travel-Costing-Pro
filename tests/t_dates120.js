/* Build 120 (owner: "travel date dalte hi ek ek kar ke sab service order me alag alag date me aa jaye ... jab tak date change na
   karein tab tak change na ho"): every new service gets the next day, also when Nights is empty; they go up to the last day of the
   trip and not past it; a date you typed yourself stays when you click another service. */
const L=require('./lib');let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const W=+(process.env.W||1366),H=+(process.env.H||900),big=W>=1000;
(async()=>{const b=await L.chromium.launch();const D=await L.admin(b,big?{viewport:{width:W,height:H}}:{viewport:{width:W,height:H},isMobile:true,hasTouch:true});const p=D.p;const errs=[];p.on('pageerror',e=>errs.push(e.message));
const open=async()=>{if(!big)await p.evaluate(()=>window.hxDayPlan&&hxDayPlan.open(null));await p.waitForTimeout(400);};
const svc=()=>p.evaluate(()=>services.filter(s=>!s.linked).map(s=>(s.date||s.checkIn||'').slice(5)));
const start=async(nights)=>{await L.newCosting(p,'');await p.waitForTimeout(600);await p.fill('#personName','Date Family');await p.fill('#dashAdults','2');await p.dispatchEvent('#dashAdults','input');
 if(process.env.BR==='webkit'){await p.fill('#travelDate','2027-03-01');}else{await p.click('#travelDate',{position:{x:14,y:20}});await p.keyboard.type('03012027',{delay:40});await p.keyboard.press('Tab');}await p.waitForTimeout(600);
 if(nights){await p.fill('#sheetNights',nights);await p.dispatchEvent('#sheetNights','input');await p.dispatchEvent('#sheetNights','change');await p.waitForTimeout(500);}};
const addTours=async n=>{const fd=[];for(let i=0;i<n;i++){await open();await p.click('.efc[data-cat=cservice]');await p.waitForTimeout(400);fd.push((await p.inputValue('#efDate')).slice(5));await p.fill('#efName','Tour '+(i+1));await p.fill('#efA','2');await p.fill('#efRA','1000');await p.click('#efAdd');await p.waitForTimeout(900);}return fd;};
const T=W+': ';const WK=process.env.BR==='webkit';/* the WebKit test browser cannot type into a date box: there the travel date is filled in and the typed-date checks run only in Chrome / Firefox */
await start('');let fd=await addTours(5);let s=await svc();
ok(fd.join(' ')==='03-01 03-02 03-03 03-04 03-05'&&s.join(' ')===fd.join(' '),T+'Nights empty: 5 services on 5 days in order ('+s.join(' ')+')');
await start('3');fd=await addTours(5);s=await svc();
ok(s.join(' ')==='03-01 03-02 03-03 03-04 03-04',T+'3 nights (1-4 Mar): services go day by day up to the last day, never past it ('+s.join(' ')+')');
const cls=await p.evaluate(()=>[...document.querySelectorAll('#stmtBody .st-date')].filter(x=>x.classList.contains('is-out')).length);
ok(cls===0,T+'no service marked "outside the trip" ('+cls+')');
if(!WK){await start('4');await open();await p.click('.efc[data-cat=cservice]');await p.waitForTimeout(400);
await p.click('#efDate',{position:{x:14,y:15}});await p.keyboard.type('03042027',{delay:40});await p.waitForTimeout(400);
for(const c of ['ticket','meal','cservice']){await p.click('.efc[data-cat='+c+']');await p.waitForTimeout(600);}
ok(await p.inputValue('#efDate')==='2027-03-04',T+'your own date (4 Mar) stays after clicking Entry Ticket, Meal, Custom Service ('+await p.inputValue('#efDate')+')');
await p.fill('#efName','My tour');await p.fill('#efA','2');await p.fill('#efRA','1000');await p.click('#efAdd');await p.waitForTimeout(900);
ok((await svc()).join(' ')==='03-04',T+'it is added on your date ('+(await svc()).join(' ')+')');
await open();await p.click('.efc[data-cat=cservice]');await p.waitForTimeout(400);
ok(await p.inputValue('#efDate')==='2027-03-05',T+'after Add the next service goes to the next day again (5 Mar: '+await p.inputValue('#efDate')+')');
}
/* a new costing starts with the automatic date again */
if(!WK){await p.click('#efDate',{position:{x:14,y:15}});await p.keyboard.type('03032027',{delay:40});await p.waitForTimeout(300);}
if(!big)await p.evaluate(()=>window.hxDayPlan&&hxDayPlan.close());
await start('2');await open();await p.click('.efc[data-cat=cservice]');await p.waitForTimeout(400);
ok(await p.inputValue('#efDate')==='2027-03-01',T+'new costing: first service on the travel date again ('+await p.inputValue('#efDate')+')');
ok(!errs.length,T+'no page errors '+JSON.stringify(errs).slice(0,200));
console.log(P+' passed, '+F+' failed');await b.close();process.exit(F?1:0);})();
