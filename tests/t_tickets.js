// Build 97 (owner, 23 Dec 2026): "costing me entry ticket me Add Another ticket ... ek se jada ticket le ske".
// Entry Ticket item: "+ Add another ticket" adds more tickets in one go; each becomes its own ticket line.
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
const errs=[];
for(const [dev,vp] of [['laptop',undefined],['phone',{...L.devices['iPhone 13']}]]){
 const A=await L.admin(b,vp);const p=A.p;p.on('pageerror',e=>errs.push(String(e)));
 await p.evaluate(()=>showPage('rates'));await p.waitForTimeout(500);await p.click('#ratesTab-tk');await p.waitForTimeout(400);
 for(const t of [['Phi Phi Island Entry',800,400],['Big Buddha Entry',200,100]]){
  for(const [id,v] of [['ticketName2',t[0]],['ticketPrice2',t[1]],['ticketChildRate2',t[2]]]){await p.fill('#'+id,String(v));await p.dispatchEvent('#'+id,'input');}
  await p.click('#saveTicket2Btn');await p.waitForTimeout(600);}
 await L.newCosting(p,'Ticket Client');await p.waitForTimeout(1000);await p.keyboard.press('Escape');
 if(dev==='phone'&&await p.locator('#dpAddAny').filter({visible:true}).count()){await p.locator('#dpAddAny').filter({visible:true}).first().click();await p.waitForTimeout(900);}
 await p.locator('.efc[data-cat="ticket"]').filter({visible:true}).first().click();await p.waitForTimeout(900);
 ok(await p.isVisible('#efTkAdd'),dev+': Entry Ticket shows "+ Add another ticket"');
 const n0=await p.evaluate(()=>services.length);
 await p.evaluate(()=>{const s=document.getElementById('efPick');const o=[...s.options].find(o=>/Phi Phi/.test(o.text));s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));
   const a=document.getElementById('efA'),c=document.getElementById('efC');a.value=2;c.value=1;a.dispatchEvent(new Event('input',{bubbles:true}));c.dispatchEvent(new Event('input',{bubbles:true}));});
 const sy0=await p.evaluate(()=>document.scrollingElement.scrollTop);
 await p.click('#efTkAdd');await p.waitForTimeout(300);await p.click('#efTkAdd');await p.waitForTimeout(300);
 const sy1=await p.evaluate(()=>document.scrollingElement.scrollTop);
 ok(sy0===sy1,dev+': pressing "+ Add another ticket" does not move the page ('+sy0+' / '+sy1+')');
 ok(await p.evaluate(()=>{const r=[...document.querySelectorAll('#efTkRows .tkx-row')].pop().getBoundingClientRect();return r.top>=0&&r.top<innerHeight;}),dev+': the new ticket row is in view');
 ok(await p.locator('#efTkRows .tkx-row').count()===2,dev+': two more ticket rows');
 await p.evaluate(()=>{const r=document.querySelectorAll('#efTkRows .tkx-row');const s1=r[0].querySelector('.tkx-pick');s1.value=[...s1.options].find(o=>/Big Buddha/.test(o.text)).value;s1.dispatchEvent(new Event('change',{bubbles:true}));
   const s2=r[1].querySelector('.tkx-pick');s2.value=[...s2.options].find(o=>/Type my own/.test(o.text)).value;s2.dispatchEvent(new Event('change',{bubbles:true}));});
 await p.waitForTimeout(400);
 /* build 107: an admin's own ticket opens "Add a new entry ticket" (same as Saved Rates); Cancel → nothing chosen */
 ok(await p.isVisible('.rd-card')&&await p.textContent('#rdTitle')==='Add a new entry ticket',dev+': own ticket opens the "Add a new entry ticket" window');
 await p.click('.rd-cancel');await p.waitForTimeout(300);
 ok(!await p.isVisible('.rd-card')&&await p.evaluate(()=>document.querySelectorAll('#efTkRows .tkx-pick')[1].value==='')&&await p.evaluate(()=>services.length)===n0,dev+': Cancel → window closed, row empty, nothing added');
 await p.evaluate(()=>{const s2=document.querySelectorAll('#efTkRows .tkx-pick')[1];s2.value='__custom__';s2.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(400);
 await p.fill('#rdName','Elephant Camp');await p.fill('#rdAdult','500');await p.fill('#rdChild','250');await p.click('.rd-save');await p.waitForTimeout(700);
 ok(!await p.isVisible('.rd-card')&&await p.evaluate(()=>{const s=document.querySelectorAll('#efTkRows .tkx-pick')[1];return s.options[s.selectedIndex].text==='Elephant Camp';}),dev+': Save → Elephant Camp saved and chosen in that row');
 const amt=await p.textContent('#efAmt');
 ok(/3,?750/.test(amt),dev+': "Total for this item" counts all 3 tickets: 2000 + 500 + 1250 = 3750 ('+amt+')');
 await p.click('#efAdd');await p.waitForTimeout(900);
 const lines=await p.evaluate(n=>services.slice(n).map(s=>({n:s.name,t:s.type,p:s.price,a:s.adultQty,c:s.childQty,g:!!s.linked})),n0);
 ok(lines.length===3&&lines.every(l=>l.t==='Ticket'&&l.a===2&&l.c===1&&!l.g),dev+': 3 ticket lines added, each 2 adults + 1 child '+JSON.stringify(lines));
 ok(lines.map(l=>l.p).join()==='2000,500,1250',dev+': prices right (Phi Phi 2000, Big Buddha 500, Elephant Camp 1250)');
 ok(await p.locator('#efTkRows .tkx-row').count()===0,dev+': the form is empty again after adding');
 const q=await p.evaluate(()=>{const t=document.querySelector('#stmtBody');return t?t.innerText:''});
 ok(/Phi Phi/.test(q)&&/Big Buddha/.test(q)&&/Elephant Camp/.test(q),dev+': all three show in the list');
 // remove a row
 if(!await p.isVisible('#efTkAdd')){if(await p.locator('#dpAddAny').filter({visible:true}).count()){await p.locator('#dpAddAny').filter({visible:true}).first().click();await p.waitForTimeout(900);}await p.locator('.efc[data-cat="ticket"]').filter({visible:true}).first().click();await p.waitForTimeout(700);}
 await p.click('#efTkAdd');await p.waitForTimeout(300);await p.locator('#efTkRows .tkx-del').first().click();await p.waitForTimeout(300);
 ok(await p.locator('#efTkRows .tkx-row').count()===0,dev+': "✕ Remove" takes a row away');
 // with transfer: the transfer stays with the first ticket, the extra ticket is its own line
 if(dev==='laptop'){
  const n1=await p.evaluate(()=>services.length);
  await p.evaluate(()=>{const s=document.getElementById('efPick');s.value=[...s.options].find(o=>/Phi Phi/.test(o.text)).value;s.dispatchEvent(new Event('change',{bubbles:true}));});
  await p.locator('[data-mealopt="with"]').filter({visible:true}).first().click();await p.waitForTimeout(500);
  await p.evaluate(()=>{const s=document.getElementById('efMtPick');s.value=[...s.options].find(o=>/Type my own|own/i.test(o.text)).value;s.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(300);
  await p.fill('#efMtName','Hotel to pier');await p.fill('#efMtPrice','600');
  ok(await p.isVisible('#efTkAdd'),'laptop: "+ Add another ticket" also with "With Transfer"');
  await p.click('#efTkAdd');await p.waitForTimeout(300);
  await p.evaluate(()=>{const s1=document.querySelector('#efTkRows .tkx-pick');s1.value=[...s1.options].find(o=>/Big Buddha/.test(o.text)).value;s1.dispatchEvent(new Event('change',{bubbles:true}));});
  await p.click('#efAdd');await p.waitForTimeout(900);
  const l2=await p.evaluate(n=>services.slice(n).map(s=>({n:s.name,t:s.type,g:!!s.linked,gid:s.groupId||''})),n1);
  ok(l2.length===3&&l2[0].t==='Ticket'&&l2[1].t==='Transfer'&&l2[1].g&&l2[2].t==='Ticket'&&!l2[2].g&&!l2[2].gid,'laptop: ticket + its transfer + the extra ticket as its own line '+JSON.stringify(l2));
  // editing one ticket line: no "add another" (it changes only that line)
  await p.evaluate(n=>{const i=services.findIndex((s,j)=>j>=n&&/Big Buddha/.test(s.name));window.__i=i;},n0);
  const ed=await p.evaluate(()=>{const b=[...document.querySelectorAll('#stmtBody button')].find(x=>/^Edit entry/.test(x.getAttribute('aria-label')||''));if(b){b.click();return true}return false});
  await p.waitForTimeout(600);
  ok(ed,'laptop: found the Edit button of a line');
  if(ed)ok(!await p.isVisible('#efTkAdd'),'laptop: editing a line hides "+ Add another ticket"');
  // Custom Service (SIC / Private) with a ticket: also "+ Add another ticket" (owner: "har ticket me aa raha hai na")
  await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();});await p.waitForTimeout(300);
  await p.click('#addCustomServiceBtn');await p.waitForTimeout(500);
  await p.click('[data-svc="private"]');await p.waitForTimeout(300);
  await p.fill('#efName','Island tour by private boat');await p.fill('#efRA','1500');await p.fill('#efRC','700');
  await p.click('[data-tkopt="with"]');await p.waitForTimeout(400);
  await p.fill('#efTkName','National park fee');await p.fill('#efTkA','300');await p.fill('#efTkC','150');
  ok(await p.isVisible('#efTkAdd'),'laptop: Custom Service → With Ticket shows "+ Add another ticket"');
  await p.click('#efTkAdd');await p.waitForTimeout(300);
  await p.evaluate(()=>{const s1=document.querySelector('#efTkRows .tkx-pick');s1.value=[...s1.options].find(o=>/Big Buddha/.test(o.text)).value;s1.dispatchEvent(new Event('change',{bubbles:true}));});
  const n2=await p.evaluate(()=>services.length);
  await p.click('#efAdd');await p.waitForTimeout(900);
  let l3=await p.evaluate(n=>services.slice(n).map(s=>({n:s.name,t:s.type,g:!!s.linked,p:s.price})),n2);
  ok(l3.length===3&&l3[1].t==='Ticket'&&l3[1].g&&l3[2].t==='Ticket'&&l3[2].g&&/Big Buddha/.test(l3[2].n),'laptop: custom service + its 2 tickets '+JSON.stringify(l3));
  // edit it: both tickets come back in the form, saving keeps both
  await p.evaluate(n=>{const i=services.findIndex((s,j)=>j>=n&&/private boat/.test(s.name));const b=[...document.querySelectorAll('#stmtBody button')].filter(x=>/^Edit entry/.test(x.getAttribute('aria-label')||''));const r=[...document.querySelectorAll('#stmtBody tr')];window.__e=i;},n2);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('#stmtBody button')].find(x=>/^Edit entry/.test(x.getAttribute('aria-label')||'')&&x.closest('tr')&&/private boat/.test(x.closest('tr').innerText));b&&b.click();});await p.waitForTimeout(700);
  ok(await p.locator('#efTkRows .tkx-row').count()===1&&await p.inputValue('#efTkName')==='National park fee','laptop: editing the custom service shows both its tickets');
  await p.click('#efAdd');await p.waitForTimeout(900);
  l3=await p.evaluate(()=>services.filter(s=>/private boat|National park|Big Buddha/.test(s.name)).map(s=>s.name+(s.linked?'*':'')));
  ok(l3.filter(x=>/National park/.test(x)).length===1&&l3.filter(x=>/Big Buddha.*\*/.test(x)).length===1,'laptop: after saving the change both tickets are still there, once '+JSON.stringify(l3));
  // Custom Transfer → Enroute → With Ticket has it too
  await p.click('#addCustomTransferBtn');await p.waitForTimeout(400);await p.click('[data-route="enroute"]');await p.waitForTimeout(300);await p.click('[data-tkopt="with"]');await p.waitForTimeout(400);
  ok(await p.isVisible('#efTkAdd'),'laptop: Custom Transfer → Enroute → With Ticket shows it too');
  // the old transfer + ticket flow still has it
  await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();});await p.waitForTimeout(300);
  await p.locator('.efc[data-cat="transfer"]').filter({visible:true}).first().click();await p.waitForTimeout(400);
  await p.click('[data-route="enroute"]');await p.waitForTimeout(300);await p.click('[data-tkopt="with"]');await p.waitForTimeout(400);
  ok(await p.isVisible('#efTkAdd'),'laptop: Transfer → Enroute → With Ticket still has "+ Add another ticket"');
  await p.locator('.efc[data-cat="hotel"]').filter({visible:true}).first().click();await p.waitForTimeout(400);
  ok(!await p.isVisible('#efTkAdd'),'laptop: Hotel does not show it');
 }
 await p.screenshot({path:'out/tickets_'+dev+'.png'}).catch(()=>{});
 await A.ctx.close().catch(()=>{});
}
ok(!errs.filter(e=>!/favicon|net::ERR/.test(e)).length,'no page errors '+JSON.stringify(errs).slice(0,300));
console.log('t_tickets: '+pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})();
