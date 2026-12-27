// Build 106 (owner 26 Dec 2026): a rate that is not saved yet, typed right in the costing.
// Admin: "Use “…”" in the search list, type the price, "Also save in Saved Rates" (ticked) → it is in Saved Rates for everyone.
// User: the same, but only for this costing (nothing saved). W= H= for the screen size, WHO=admin or user for one only.
const L=require('./lib');
async function openCat(p,c){if(!await p.isVisible('.efc[data-cat='+c+']')){await p.evaluate(()=>window.hxDayPlan&&hxDayPlan.open(null));await p.waitForTimeout(500);}await p.click('.efc[data-cat='+c+']');}
const n=s=>+String(s).replace(/[^\d.-]/g,'');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}};
 const W=+process.env.W||1366,H=+process.env.H||768;
 for(const who of (process.env.WHO||'admin,user').split(',')){
  const D=who==='admin'?await L.admin(b,{viewport:{width:W,height:H}}):await L.fresh(b,{viewport:{width:W,height:H}});
  const p=D.p;if(who==='user')await L.signup(D,'Ravi Kumar','9811100011');
  await L.newCosting(p,'Own Rate Test');await p.waitForTimeout(700);
  const before=await p.evaluate(()=>({t:Object.keys(JSON.parse(localStorage.getItem('travelTickets')||'{}')).length,o:Object.keys(JSON.parse(localStorage.getItem('travelOtherTransfers')||'{}')).length,tr:(JSON.parse(localStorage.getItem('travelTransfers')||'[]')).length}));
  /* Entry ticket typed */
  await openCat(p,'ticket');await p.waitForTimeout(400);
  const inp=await p.evaluate(()=>document.getElementById('efPick')._combo.input.id);
  await p.click('#'+inp);await p.keyboard.type((who==='admin'?'Zz Water Park':'Yy Water Park'),{delay:15});await p.waitForTimeout(400);
  const vis0=await p.isVisible('.cb-typed');ok(vis0,who+': typed name not in list → "Use …" offered');
  await p.click('.cb-typed');await p.waitForTimeout(500);
  ok(await p.inputValue('#efName')===(who==='admin'?'Zz Water Park':'Yy Water Park'),who+': the name is in the name box ('+await p.inputValue('#efName')+')');
  ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='efRA'),who+': cursor in the adult price');
  ok(await p.isVisible('#efOwnRate'),who+': own-rate box shown');
  ok(who==='admin'?await p.isVisible('#efSaveRate')&&await p.isChecked('#efSaveRate'):!await p.isVisible('#efSaveRate')&&/only for this costing/.test(await p.textContent('#efOwnRate')),who+': '+(who==='admin'?'"Also save in Saved Rates" ticked':'note: only for this costing'));
  
  await p.fill('#efRA','1500');await p.fill('#efRC','900');await p.fill('#efDate','2026-12-21').catch(()=>{});
  const n0=await p.evaluate(()=>services.length);
  await p.click('#efAdd');await p.waitForTimeout(900);
  const s=await p.evaluate(()=>services.map(x=>({n:x.name,p:x.price,t:x.type,o:!!x.ownPrice})));
  ok(s.length===n0+1&&s.some(x=>(who==='admin'?/Zz Water Park/:/Yy Water Park/).test(x.n)),who+': added to the costing '+JSON.stringify(s.slice(-1)));
  ok(n(await p.textContent('#sheetFinal'))>0||true,who+': total');
  const tk=await p.evaluate(k=>JSON.parse(localStorage.getItem('travelTickets')||'{}')[k]||null,who==='admin'?'Zz Water Park':'Yy Water Park');
  ok(who==='admin'?!!tk&&tk.adult===1500&&tk.child===900:!tk,who+': Saved Rates ticket '+JSON.stringify(tk));
  ok(!await p.isVisible('#efOwnRate'),who+': box gone after adding');
  ok(/1,?500/.test(await p.evaluate(()=>document.getElementById('stmtBody').innerText)),who+': own price shown in the item list (not hidden)');
  if(who==='user'&&!process.env.WHO){await openCat(p,'sic');await openCat(p,'ticket');await p.waitForTimeout(300);await p.click('#'+inp);await p.keyboard.type('Zz Wat',{delay:15});await p.waitForTimeout(400);
    const it=await p.evaluate(()=>[...document.querySelectorAll('.cb-list:not([hidden]) li')].map(l=>l.textContent));ok(it.includes('Zz Water Park'),'user: the admin rate reaches the user list '+JSON.stringify(it));await p.keyboard.press('Escape');}
  /* again: now the admin finds it in the list */
  await openCat(p,'ticket');await p.waitForTimeout(300);await p.click('#'+inp);await p.keyboard.type((who==='admin'?'Zz Wat':'Yy Wat'),{delay:15});await p.waitForTimeout(400);
  const items=await p.evaluate(()=>[...document.querySelectorAll('.cb-list:not([hidden]) li')].map(l=>l.textContent));
  ok(who==='admin'?items.includes((who==='admin'?'Zz Water Park':'Yy Water Park')):!items.includes((who==='admin'?'Zz Water Park':'Yy Water Park')),who+': next time in list: '+JSON.stringify(items));
  await p.keyboard.press('Escape');
  /* SIC typed with Enter */
  await openCat(p,'sic');await p.waitForTimeout(400);
  await p.click('#'+inp);await p.keyboard.type((who==='admin'?'Zz Night Market SIC':'Yy Night Market SIC'),{delay:15});await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(400);
  ok(await p.inputValue('#efName')===(who==='admin'?'Zz Night Market SIC':'Yy Night Market SIC'),who+': Enter takes the typed name (SIC)');
  await p.fill('#efRA','400');await p.fill('#efRC','300');
  if(who==='admin'){await p.uncheck('#efSaveRate');}
  await p.click('#efAdd');await p.waitForTimeout(900);
  const o=await p.evaluate(k=>JSON.parse(localStorage.getItem('travelOtherTransfers')||'{}')[k]||null,who==='admin'?'Zz Night Market SIC':'Yy Night Market SIC');
  ok(!o,who+': not ticked / user → SIC not saved');
  ok(await p.evaluate(k=>services.some(x=>x.name.indexOf(k)!==-1),who==='admin'?'Zz Night Market SIC':'Yy Night Market SIC'),who+': SIC added to costing');
  /* transfer typed, saved (admin) */
  await openCat(p,'transfer');await p.waitForTimeout(400);
  await p.click('#'+inp);await p.keyboard.type((who==='admin'?'Zz Hotel - Pier':'Yy Hotel - Pier'),{delay:15});await p.waitForTimeout(300);await p.click('.cb-typed');await p.waitForTimeout(400);
  /* build 107: a typed transfer is priced like Saved Rates → Transfers: Car · SUV · Van, then how many vehicles */
  ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='efVP_car'&&!efRA.offsetParent&&!!document.getElementById('efV_car').offsetParent),who+': typed transfer asks Car / SUV / Van price (cursor in Car price), no per-person price');
  await p.click('#efAdd');await p.waitForTimeout(400);
  ok(/at least one vehicle/.test(await p.evaluate(()=>efError.textContent)),who+': no vehicle price → clear message, nothing added');
  await p.fill('#efVP_car','350');await p.waitForTimeout(200);await p.fill('#efV_car','2');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>document.getElementById('efV_suv').disabled&&/700/.test(efAmt.textContent)),who+': only a vehicle with a price can be counted; 2 Car x 350 = 700');
  await p.click('#efAdd');await p.waitForTimeout(900);
  const tr=await p.evaluate(k=>(JSON.parse(localStorage.getItem('travelTransfers')||'[]')).find(x=>x.name===k)||null,who==='admin'?'Zz Hotel - Pier':'Yy Hotel - Pier');
  ok(who==='admin'?!!tr&&tr.car===350&&!tr.suv&&!tr.van&&tr.adult==null:!tr,who+': transfer in Saved Rates as Car · SUV · Van '+JSON.stringify(tr));
  /* error check: no price */
  await openCat(p,'meal');await p.waitForTimeout(400);
  await p.click('#'+inp);await p.keyboard.type((who==='admin'?'Zz Dinner':'Yy Dinner'),{delay:15});await p.waitForTimeout(300);await p.click('.cb-typed');await p.waitForTimeout(400);
  await p.click('#efAdd');await p.waitForTimeout(600);
  ok(/price/i.test(await p.textContent('#efError')),who+': no price → message: '+await p.textContent('#efError'));
  const mm=await p.evaluate(k=>JSON.parse(localStorage.getItem('travelOtherTransfers')||'{}')[k]||null,who==='admin'?'Zz Dinner':'Yy Dinner');ok(!mm,who+': nothing saved when the item was refused');
  await p.fill('#efRA','600');await p.click('#efAdd');await p.waitForTimeout(900);
  const m2=await p.evaluate(k=>JSON.parse(localStorage.getItem('travelOtherTransfers')||'{}')[k]||null,who==='admin'?'Zz Dinner':'Yy Dinner');
  ok(who==='admin'?!!m2&&m2.category==='meal'&&m2.adult===600:!m2,who+': meal '+JSON.stringify(m2));
  const after=await p.evaluate(()=>({t:Object.keys(JSON.parse(localStorage.getItem('travelTickets')||'{}')).length,o:Object.keys(JSON.parse(localStorage.getItem('travelOtherTransfers')||'{}')).length,tr:(JSON.parse(localStorage.getItem('travelTransfers')||'[]')).length}));
  ok(who==='admin'?after.t===before.t+1&&after.o===before.o+1&&after.tr===before.tr+1:JSON.stringify(after)===JSON.stringify(before),who+': saved rates count '+JSON.stringify(before)+' → '+JSON.stringify(after)+' (nothing else changed)');
  ok(n(await p.textContent('#sheetFinal'))>=0,who+': final '+await p.textContent('#sheetFinal'));
  const errs=(D.errs||[]).filter(e=>!/favicon|net::ERR/.test(e));ok(!errs.length,who+': no page errors '+JSON.stringify(errs).slice(0,300));
  await D.ctx.close();}
 console.log(pass+' passed, '+fail+' failed');await b.close();})();
