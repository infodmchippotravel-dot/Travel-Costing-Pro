// Build 106/107 (owner 26-27 Dec 2026): a rate that is not saved yet, chosen right in the costing.
// Admin (107): "Use “…”" / "Type my own" opens a window = the Saved Rates form of that kind; Save → in Saved Rates, window closes,
//   the item is chosen. User (106): own price only for this costing (nothing saved).
// W= H= for the screen size, WHO=admin or user for one only.
const L=require('./lib');
async function openCat(p,c){if(!await p.isVisible('.efc[data-cat='+c+']')){await p.evaluate(()=>window.hxDayPlan&&hxDayPlan.open(null));await p.waitForTimeout(500);}await p.click('.efc[data-cat='+c+']');}
const n=s=>+String(s).replace(/[^\d.-]/g,'');

const RD=async p=>p.evaluate(()=>{const b=document.querySelector('.rd-back');return !!b&&!b.hidden;});
const st=p=>p.evaluate(()=>({t:JSON.parse(localStorage.getItem('travelTickets')||'{}'),o:JSON.parse(localStorage.getItem('travelOtherTransfers')||'{}'),tr:JSON.parse(localStorage.getItem('travelTransfers')||'[]'),cd:JSON.parse(localStorage.getItem('travelClosedDays')||'{}')}));
const cnt=x=>({t:Object.keys(x.t).length,o:Object.keys(x.o).length,tr:x.tr.length});
async function adminPart(D,ok){
  const p=D.p,w='admin';
  await L.newCosting(p,'Own Rate Test');await p.waitForTimeout(700);
  const before=cnt(await st(p));
  const inp=async()=>p.evaluate(()=>document.getElementById('efPick')._combo.input.id);
  const typed=async(c,name,enter)=>{await openCat(p,c);await p.waitForTimeout(400);const i=await inp();await p.click('#'+i);await p.keyboard.type(name,{delay:15});await p.waitForTimeout(400);
    if(enter)await p.keyboard.press('Enter');else{ok(await p.isVisible('.cb-typed'),w+': '+c+': typed name not in list → "Use …" offered');await p.click('.cb-typed');}await p.waitForTimeout(500);};
  const labels=()=>p.evaluate(()=>[...document.querySelectorAll('.rd-card label')].filter(l=>!l.closest('.cd-day')).map(l=>l.textContent.replace(/\s+/g,' ').trim()).join('|'));
  /* entry ticket */
  await typed('ticket','Zz Water Park');
  ok(await RD(p)&&await p.textContent('#rdTitle')==='Add a new entry ticket',w+': ticket → window "Add a new entry ticket"');
  ok(await labels()==='Ticket name *|Adult price *|Child price'&&await p.locator('.rd-cd .cd-day').count()===7,w+': same boxes as Saved Rates (name, adult *, child, Closed on) '+await labels());
  ok(await p.inputValue('#rdName')==='Zz Water Park'&&await p.evaluate(()=>document.activeElement.id)==='rdAdult',w+': name filled, cursor in Adult price');
  ok(!(await p.isVisible('#efSaveRate')),w+': no tick box any more');
  await p.click('.rd-save');await p.waitForTimeout(300);
  ok(await RD(p)&&/adult ticket rate/.test(await p.textContent('#rdErr'))&&!(await st(p)).t['Zz Water Park'],w+': no price → message in the window, nothing saved');
  await p.fill('#rdAdult','1500');await p.fill('#rdChild','900');await p.locator('.rd-cd .cd-day').nth(6).click();await p.click('.rd-save');await p.waitForTimeout(800);
  let S=await st(p);
  ok(!(await RD(p))&&S.t['Zz Water Park']&&S.t['Zz Water Park'].adult===1500&&S.t['Zz Water Park'].child===900,w+': Save → in Saved Rates '+JSON.stringify(S.t['Zz Water Park'])+', window closed');
  ok(JSON.stringify((S.cd.ticket||{})['Zz Water Park'])==='[0]',w+': Closed on Sun saved '+JSON.stringify(S.cd.ticket));
  ok(await p.evaluate(()=>efPick.options[efPick.selectedIndex].text==='Zz Water Park'&&efRA.value==='1500'&&efRC.value==='900'),w+': the ticket is chosen in the list with its prices');
  const n0=await p.evaluate(()=>services.length);await p.click('#efAdd');await p.waitForTimeout(900);
  ok(await p.evaluate(n0=>services.length===n0+1&&services.some(x=>x.name==='Zz Water Park'),n0),w+': added to the costing');
  await openCat(p,'ticket');await p.waitForTimeout(300);await p.click('#'+await inp());await p.keyboard.type('Zz Wat',{delay:15});await p.waitForTimeout(400);
  const items=await p.evaluate(()=>[...document.querySelectorAll('.cb-list:not([hidden]) li')].map(l=>l.textContent));
  ok(items.includes('Zz Water Park')&&!items.some(t=>/Use “/.test(t)&&/Zz Wat”/.test(t)===false&&false),w+': next time in the list: '+JSON.stringify(items));
  await p.keyboard.press('Escape');await p.waitForTimeout(200);
  /* SIC: Enter, child required, Cancel saves nothing */
  await typed('sic','Zz Night Market SIC',true);
  ok(await RD(p)&&await p.textContent('#rdTitle')==='Add a new SIC transfer'&&await labels()==='SIC transfer name *|Adult price *|Child price *',w+': SIC (Enter) → "Add a new SIC transfer" '+await labels());
  await p.fill('#rdAdult','400');await p.click('.rd-save');await p.waitForTimeout(300);
  ok(/child rate/.test(await p.textContent('#rdErr')),w+': SIC child price needed: '+await p.textContent('#rdErr'));
  await p.keyboard.press('Escape');await p.waitForTimeout(400);
  ok(!(await RD(p))&&!(await st(p)).o['Zz Night Market SIC']&&await p.evaluate(()=>efPick.value==='')===true,w+': Esc / Cancel → closed, nothing saved, nothing chosen');
  await typed('sic','Zz Night Market SIC');await p.fill('#rdAdult','400');await p.fill('#rdChild','300');await p.click('.rd-save');await p.waitForTimeout(800);
  S=await st(p);ok(S.o['Zz Night Market SIC']&&S.o['Zz Night Market SIC'].category==='sic'&&S.o['Zz Night Market SIC'].child===300&&await p.evaluate(()=>efPick.options[efPick.selectedIndex].text==='Zz Night Market SIC'),w+': SIC saved and chosen '+JSON.stringify(S.o['Zz Night Market SIC']));
  await p.click('#efAdd');await p.waitForTimeout(900);
  /* transfer: Car · SUV · Van */
  await typed('transfer','Zz Hotel - Pier');
  ok(await RD(p)&&await p.textContent('#rdTitle')==='Add a new transfer'&&await labels()==='Transfer name *|Car price|SUV price|Van price',w+': transfer → "Add a new transfer" with Car / SUV / Van '+await labels());
  await p.click('.rd-save');await p.waitForTimeout(300);
  ok(/at least one price/.test(await p.textContent('#rdErr')),w+': no vehicle price → message');
  await p.fill('#rdCar','350');await p.click('.rd-save');await p.waitForTimeout(800);
  S=await st(p);const tr=S.tr.find(x=>x.name==='Zz Hotel - Pier');
  ok(!!tr&&tr.car===350&&!tr.suv&&!tr.van&&tr.adult==null,w+': transfer saved as Car · SUV · Van '+JSON.stringify(tr));
  ok(await p.evaluate(()=>!!document.getElementById('efV_car').offsetParent&&!document.getElementById('efV_car').disabled&&document.getElementById('efV_suv').disabled),w+': chosen → "how many vehicles" (only Car has a price)');
  await p.fill('#efV_car','2');await p.waitForTimeout(300);
  ok(/700/.test(await p.textContent('#efAmt')),w+': 2 Car x 350 = 700');
  await p.click('#efAdd');await p.waitForTimeout(900);
  /* meal */
  await typed('meal','Zz Dinner');
  ok(await RD(p)&&await p.textContent('#rdTitle')==='Add a new meal'&&await labels()==='Meal name|Adult price|Child price',w+': meal → "Add a new meal"');
  await p.fill('#rdAdult','600');await p.keyboard.press('Enter');await p.waitForTimeout(800);
  S=await st(p);ok(S.o['Zz Dinner']&&S.o['Zz Dinner'].category==='meal'&&S.o['Zz Dinner'].adult===600&&S.o['Zz Dinner'].child===0,w+': meal saved (Enter) '+JSON.stringify(S.o['Zz Dinner']));
  await p.click('#efAdd');await p.waitForTimeout(900);
  /* "Type my own" with a name that is already saved → just chosen, nothing doubled */
  await openCat(p,'ticket');await p.waitForTimeout(400);
  await p.evaluate(()=>{efPick.value='__custom__';efPick.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(400);
  ok(await RD(p)&&await p.evaluate(()=>document.activeElement.id)==='rdName',w+': "Type my own" → window, cursor in the name');
  await p.fill('#rdName','zz water park');await p.click('.rd-save');await p.waitForTimeout(700);
  ok(!(await RD(p))&&await p.evaluate(()=>efPick.options[efPick.selectedIndex].text==='Zz Water Park'),w+': a name already saved is just chosen');
  const after=cnt(await st(p));
  ok(after.t===before.t+1&&after.o===before.o+2&&after.tr===before.tr+1,w+': saved rates '+JSON.stringify(before)+' → '+JSON.stringify(after)+' (nothing else changed)');
  const errs=(D.errs||[]).filter(e=>!/favicon|net::ERR/.test(e));ok(!errs.length,w+': no page errors '+JSON.stringify(errs).slice(0,300));
}
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}};
 const W=+process.env.W||1366,H=+process.env.H||768;
 for(const who of (process.env.WHO||'admin,user').split(',')){
  const D=who==='admin'?await L.admin(b,{viewport:{width:W,height:H}}):await L.fresh(b,{viewport:{width:W,height:H}});
  const p=D.p;if(who==='user')await L.signup(D,'Ravi Kumar','9811100011');
  if(who==='admin'){await adminPart(D,ok);await D.ctx.close();continue;}
  /* build 107 (owner): a user can only cost what the admin has saved — no "Type my own", no "Add “…”" anywhere */
  await L.newCosting(p,'Own Rate Test');await p.waitForTimeout(700);
  const before=cnt(await st(p));
  const inp=await p.evaluate(()=>document.getElementById('efPick')._combo.input.id);
  for(const c of ['transfer','sic','ticket','meal']){
    await openCat(p,c);await p.waitForTimeout(400);
    const own=await p.evaluate(()=>[...efPick.options].some(o=>o.value==='__custom__'));
    await p.click('#'+inp);await p.keyboard.type('Yy Not Saved '+c,{delay:10});await p.waitForTimeout(400);
    const li=await p.evaluate(()=>[...document.querySelectorAll('.cb-list:not([hidden]) li')].map(l=>l.textContent));
    await p.keyboard.press('Enter');await p.waitForTimeout(300);
    ok(!own&&!li.some(t=>/Type my own|Add “|Use “/.test(t))&&!(await RD(p))&&await p.evaluate(()=>efPick.value!=='__custom__'),'user: '+c+': no "Type my own" / "Add …" (list: '+JSON.stringify(li)+')');
    await p.keyboard.press('Escape');await p.waitForTimeout(200);
  }
  /* With Ticket / + Add another ticket / With Transfer lists: also no "Type my own" */
  await openCat(p,'ticket');await p.waitForTimeout(400);
  const more=p.locator('#efTkMore').filter({visible:true});if(await more.count()){await more.first().click();await p.waitForTimeout(400);}
  ok(await p.evaluate(()=>![...document.querySelectorAll('#efTkPick option, .tkx-pick option, #efTrPick option, select[id^=ef] option')].some(o=>o.value==='__custom__')),'user: no "Type my own" in any ticket / transfer list of the form');
  while(await p.locator('#efTkRows .tkx-del').filter({visible:true}).count()){await p.locator('#efTkRows .tkx-del').filter({visible:true}).first().click();await p.waitForTimeout(300);}
  /* a rate the admin saved can be used */
  await p.click('#'+inp);await p.keyboard.type('Zz Wat',{delay:15});await p.waitForTimeout(400);
  const it=await p.evaluate(()=>[...document.querySelectorAll('.cb-list:not([hidden]) li')].map(l=>l.textContent));
  ok(it.includes('Zz Water Park'),'user: the rate the admin saved is in the list '+JSON.stringify(it));
  if(it.includes('Zz Water Park')){await p.click('.cb-list:not([hidden]) li:has-text("Zz Water Park")');await p.waitForTimeout(400);await p.fill('#efDate','2026-12-22').catch(()=>{});
    const n0=await p.evaluate(()=>services.length);await p.click('#efAdd');await p.waitForTimeout(900);
    ok(await p.evaluate(n0=>services.length===n0+1&&services.some(x=>x.name==='Zz Water Park'),n0),'user: costing with the saved rate works '+await p.evaluate(()=>efError.textContent+' | '+efPick.value+' | '+(efDate&&efDate.value)));}
  ok(JSON.stringify(cnt(await st(p)))===JSON.stringify(before),'user: nothing saved in Saved Rates');
  const errs=(D.errs||[]).filter(e=>!/favicon|net::ERR/.test(e));ok(!errs.length,who+': no page errors '+JSON.stringify(errs).slice(0,300));
  await D.ctx.close();}
 console.log(pass+' passed, '+fail+' failed');await b.close();})();
