/* One-screen costing: the quotation is the view and the editor. Adds a hotel, a transfer and an Entry Ticket with Transfer through the form, then ✎ Edit on details and items takes you to their place in the form on the left (build 105). Also: no list on the left, copy and delete on the quotation lines. Prints FAIL lines and a summary. */
const L=require('./lib');
const W=+(process.env.W||1366),H=+(process.env.H||768);
let F=0,P=0;const ok=(c,m)=>{if(c)P++;else{F++;console.log('FAIL',m);}};
(async()=>{const b=await L.chromium.launch();const D=await L.admin(b,{viewport:{width:W,height:H}});const p=D.p;
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await L.newCosting(p,'Flow Test');await p.waitForTimeout(600);
if(!await p.isVisible('#personName'))await p.click('.hx1-dsum button');   // short screens: Client & trip is one line, Change opens it
await p.fill('#personName','Flow Test');await p.dispatchEvent('#personName','input');
await p.fill('#travelDate','2027-01-10');await p.dispatchEvent('#travelDate','change');
await p.fill('#dashAdults','2');await p.dispatchEvent('#dashAdults','input');await p.dispatchEvent('#dashAdults','change');await p.waitForTimeout(300);
if(await p.isVisible('.hx1-dpop-x'))await p.click('.hx1-dpop-x');
const cat=async c=>{await p.click(`#dashboard .efc[data-cat=${c}]`);await p.waitForTimeout(400);};
const pick=async(id,t)=>p.evaluate(([id,t])=>{const s=document.getElementById(id);const o=[...s.options].find(o=>t&&o.text.includes(t))||[...s.options].find(o=>o.value&&!/Type my own/.test(o.text));s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return o.text;},[id,t]);
const add=async l=>{const n0=await p.evaluate(()=>services.length);await p.click('#efAdd');await p.waitForTimeout(800);const n1=await p.evaluate(()=>services.length);ok(n1>n0,l+' added'+(n1>n0?'':' — msg: '+await p.evaluate(()=>document.getElementById('efError').textContent)));return n1-n0;};
// hotel
await cat('hotel');await p.fill('#efName','Hilton Phuket Test');await p.fill('#efRoomCat','Deluxe');await p.fill('#efCheckIn','2027-01-10');await p.dispatchEvent('#efCheckIn','change');await p.fill('#efCheckOut','2027-01-13');await p.dispatchEvent('#efCheckOut','change');
await p.fill('#efHA','2');await p.dispatchEvent('#efHA','input');await p.fill('#efHAR','1000');await p.dispatchEvent('#efHAR','input');
await add('hotel');
// transfer
await cat('transfer');const tn=await pick('efPick');await p.waitForTimeout(300);
await p.evaluate(()=>{['car','suv','van'].forEach(k=>{const e=document.getElementById('efV_'+k);if(e&&e.offsetParent&&!window.__v){e.value='1';e.dispatchEvent(new Event('input',{bubbles:true}));window.__v=1;}});});
await p.fill('#efDate','2027-01-11');await add('transfer '+tn);
// ticket with transfer
await cat('ticket');await p.evaluate(()=>{const s=document.getElementById('efPick');s.value='__custom__';s.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(400);const tk='Big Buddha Test';
/* build 107: an admin's own ticket is saved through the "Add a new entry ticket" window, then chosen */
await p.fill('#rdName',tk);await p.fill('#rdAdult','300');await p.fill('#rdChild','300');await p.click('.rd-save');await p.waitForTimeout(600);
await p.fill('#efDate','2027-01-12');await p.dispatchEvent('#efDate','change');
for(const id of ['efRA','efRC'])if(await p.isVisible('#'+id)&&await p.isEditable('#'+id)){await p.fill('#'+id,'300');await p.dispatchEvent('#'+id,'input');}
ok(await p.isVisible('#efMealBar'),'Entry Ticket shows the Transfer choice');
await p.click('#efMealBar [data-mealopt=with]');await p.waitForTimeout(300);
const tt=await pick('efMtPick');await p.waitForTimeout(300);
await p.evaluate(()=>{['car','suv','van'].forEach(k=>{const e=document.getElementById('efMV_'+k);if(e&&e.offsetParent&&!window.__mv){e.value='1';e.dispatchEvent(new Event('input',{bubbles:true}));window.__mv=1;}});});
const added=await add('ticket '+tk+' with transfer '+tt);ok(added===2,'ticket + its transfer = 2 lines (got '+added+')');
const LP='#livePreview';
const toRow=async i=>{const pg='#lpSide .hx1-pg';
  await p.evaluate(i=>{const r=document.querySelector('#livePreview tr[data-lp-i="'+i+'"]'),b=document.getElementById('lpsBody');if(r&&b){const a=r.getBoundingClientRect(),c=b.getBoundingClientRect();b.scrollTop+=a.top-c.top-20;}},i);await p.waitForTimeout(150);
  while(await p.isVisible(pg).catch(()=>false)&&await p.isEnabled(pg+' [data-pg="-1"]').catch(()=>false)){await p.click(pg+' [data-pg="-1"]');await p.waitForTimeout(200);}
  await p.evaluate(()=>document.querySelectorAll('#toastRegion .toast').forEach(x=>x.remove()));   // a short message could sit over the line
  for(let k=0;k<8;k++){const vis=await p.evaluate(i=>{const r=document.querySelector('#livePreview tr[data-lp-i="'+i+'"]');if(!r)return true;const a=r.getBoundingClientRect(),b=document.getElementById('lpsBody').getBoundingClientRect();return a.top>=b.top-1&&a.bottom<=b.bottom+1;},i)&&await p.locator('#livePreview tr[data-lp-i="'+i+'"] [data-lp-item]').click({trial:true,timeout:400}).then(()=>true,()=>false);
    if(vis)return;if(!await p.isVisible(pg).catch(()=>false)||!await p.isEnabled(pg+' [data-pg="1"]').catch(()=>false))return;await p.click(pg+' [data-pg="1"]');await p.waitForTimeout(200);}};

const st=()=>p.evaluate(()=>services.map(s=>({n:s.name,d:s.date,a:s.adults,q:s.qty,t:typeof lineTotal==='function'?lineTotal(s):s.total,l:!!s.linked})));
const noBox=()=>p.evaluate(()=>{const e=document.getElementById('lpEd');return !e||e.hidden;});
const noScroll=()=>p.evaluate(()=>(()=>{const g=document.querySelector('#dashboard .lr-grid').getBoundingClientRect(),f=document.querySelector('footer.sitefooter'),fr=f.getBoundingClientRect(),max=document.documentElement.scrollHeight-innerHeight;return scrollY===0&&g.bottom<=innerHeight+0.5&&fr.top>=g.bottom-1&&max<=fr.height*1.25+80})()&&document.querySelector('.lr-main').scrollTop===0);   // the work fits the first screen and nothing jumped (the quotation panel may scroll)
ok(!(await p.isVisible('#lpBar [data-mode="view"]'))&&!(await p.isVisible('#lpBar [data-mode="edit"]')),'no separate View / Edit buttons');
/* Build 105 (owner, 26 Dec 2026): ✎ Edit / a click on a detail or item in the quotation takes you to its place in the form on the left */
const foc=()=>p.evaluate(()=>document.activeElement&&document.activeElement.id);
const noIe=()=>p.evaluate(()=>!document.querySelector('#livePreview .hx1-ie'));
/* 1. client name */
for(let k=0;k<6&&await p.locator('#lpSide .hx1-pg [data-pg="-1"]').isEnabled().catch(()=>false)&&await p.locator('#lpSide .hx1-pg [data-pg="-1"]').isVisible();k++){await p.click('#lpSide .hx1-pg [data-pg="-1"]');await p.waitForTimeout(250);}   // the details are on page 1 of the quotation
await p.click(LP+' [data-lp-ed="name"]');await p.waitForTimeout(400);
ok(await foc()==='personName'&&await noBox()&&await noIe(),'✎ Edit client: the cursor is in Client name on the left (no box in the quotation, no window)');
ok(await p.evaluate(()=>{const a=document.getElementById('personName'),r=a.getBoundingClientRect(),t=document.elementFromPoint(r.left+6,r.top+r.height/2);return t===a||a.contains(t);}),'Client name is on screen, nothing over it');
await p.fill('#personName','Sharma Family');await p.waitForTimeout(500);
ok((await p.textContent(LP+' [data-lp-f="name"] b')).trim()==='Sharma Family','typed on the left: the quotation shows the new name');
/* 2. destination (a click on the detail itself works too) */
await p.click(LP+' [data-lp-f="dest"] b');await p.waitForTimeout(400);
ok(await foc()==='sheetDestination','click on Destination: the cursor is in Destination on the left');
await p.fill('#sheetDestination','Phuket');await p.waitForTimeout(500);
ok(await p.inputValue('#sheetDestination')==='Phuket'&&/Phuket/.test(await p.textContent(LP+' [data-lp-f="dest"] b')),'destination saved and shown');
/* 3. travel date moves the items */
const s0=await st();
await p.click(LP+' [data-lp-ed="date"]');await p.waitForTimeout(400);
ok(await foc()==='travelDate','✎ Edit travel date: the cursor is in Travel date');
await p.keyboard.type('01152027',{delay:50});await p.waitForTimeout(1200);await p.keyboard.press('Tab');await p.waitForTimeout(600);   // typed like a person, right where ✎ put the cursor
const s1=await st();
ok(await p.inputValue('#travelDate')==='2027-01-15'&&s1.every((x,i)=>{const a=new Date(s0[i].d),b=new Date(x.d);return (b-a)/864e5===5;}),'travel date 10 → 15 Jan: every item moved 5 days ('+s1.map(x=>x.d).join(',')+')');
/* 4. travellers */
await p.click(LP+' [data-lp-ed="pax"]');await p.waitForTimeout(400);
ok(await foc()==='dashAdults','✎ Edit travellers: the cursor is in Adults');
await p.fill('#dashAdults','3');await p.dispatchEvent('#dashAdults','input');await p.dispatchEvent('#dashAdults','change');await p.waitForTimeout(600);
ok(await p.inputValue('#dashAdults')==='3'&&/3 Adult/.test(await p.textContent(LP+' [data-lp-f="pax"] b')),'travellers: 3 adults saved and shown');
/* 5. an item: ticket adults 2 → 3, price stays 300 */
const ti=await p.evaluate(()=>services.findIndex(s=>/Big Buddha/.test(s.name)));
const n0=(await st()).length;
await toRow(ti);await p.click(LP+' tr[data-lp-i="'+ti+'"] [data-lp-item]');await p.waitForTimeout(800);
ok(/Save change/.test(await p.textContent('#efAdd'))&&/Big Buddha/.test(await p.inputValue('#efName')+' '+await p.evaluate(()=>{const s=document.getElementById('efPick');return s.selectedIndex>0?s.options[s.selectedIndex].text:'';}))&&await noBox()&&await noIe(),'✎ Edit item: it opens in the form on the left ("Save change")');
ok(/Change item no\./.test(await p.textContent('#efTitle'))&&await p.isVisible('#efTitle'),'the form says which item is being changed');
ok(await p.evaluate(()=>{const a=document.activeElement;return !!a&&!!a.closest('#entryForm')&&a.id!=='efCat';}),'the cursor is in the form');
ok(await p.evaluate(i=>document.querySelector('#livePreview tr[data-lp-i="'+i+'"]').classList.contains('hx1-ie-on'),ti),'its line is marked in the quotation');
await p.fill('#efA','3');await p.dispatchEvent('#efA','input');await p.waitForTimeout(200);
await p.click('#efAdd');await p.waitForTimeout(1000);
const s2=await st();const tk2=s2.find(x=>/Big Buddha/.test(x.n));
ok(s2.length===n0&&tk2&&tk2.t===900,'Save change: ticket now 3 adults, no duplicate line ('+JSON.stringify(tk2)+')');
ok(s2.filter(x=>x.l).length===1,'its transfer line is still there once');
ok(/Add/.test(await p.textContent('#efAdd'))&&!/Save change/.test(await p.textContent('#efAdd'))&&!(await p.evaluate(()=>!!document.querySelector('#livePreview .hx1-ie-on'))),'form back to Add, the line is not marked any more');
/* 6. a transfer: Cancel = nothing changes */
const tri=await p.evaluate(()=>services.findIndex(s=>!s.linked&&s.category!=='hotel'&&!/Big Buddha|Hilton/.test(s.name)));
const before=JSON.stringify(await st());
await toRow(tri);await p.click(LP+' tr[data-lp-i="'+tri+'"] td:nth-child(3)');await p.waitForTimeout(800);
ok(/Save change/.test(await p.textContent('#efAdd'))&&await p.isVisible('#efCancel'),'click on a transfer line: it opens in the form with Save change and Cancel');
await p.fill('#efDate','2027-02-01');await p.click('#efCancel');await p.waitForTimeout(700);
ok(JSON.stringify(await st())===before&&!/Save change/.test(await p.textContent('#efAdd')),'Cancel: nothing changed, form back to Add');
/* 7. transfer date changed in the form */
await toRow(tri);await p.click(LP+' tr[data-lp-i="'+tri+'"] [data-lp-item]');await p.waitForTimeout(800);
await p.fill('#efDate','2027-01-19');await p.dispatchEvent('#efDate','change');await p.click('#efAdd');await p.waitForTimeout(1000);
const s4=await st();ok(s4.length===n0&&s4.some(x=>x.d==='2027-01-19'),'Save change: transfer date now 19 Jan, no duplicate ('+s4.map(x=>x.d).join(',')+')');
/* 8. hotel: big form, opens over the left side */
await p.evaluate(()=>{document.getElementById('lpsBody').scrollTop=0;});while(await p.isVisible('#lpSide .hx1-pg').catch(()=>false)&&await p.isEnabled('#lpSide .hx1-pg [data-pg="-1"]').catch(()=>false)){await p.click('#lpSide .hx1-pg [data-pg="-1"]');await p.waitForTimeout(250);}
const hi=await p.evaluate(()=>services.findIndex(s=>/Hilton/.test(s.name)));
await toRow(hi);await p.click(LP+' tr[data-lp-i="'+hi+'"] td:nth-child(3)');await p.waitForTimeout(800);
ok(/Save change/.test(await p.textContent('#efAdd'))&&await p.inputValue('#efName')==='Hilton Phuket Test'&&await noBox(),'hotel opens in the form on the left with its name');
ok(await p.evaluate(i=>document.querySelector('#livePreview tr[data-lp-i="'+i+'"]').classList.contains('hx1-ie-on'),hi),'the hotel row is lit up in the quotation');
await p.fill('#efName','Changed Name');await p.click('#efCancel');await p.waitForTimeout(700);
const s3=await st();ok(s3.some(x=>x.n.includes('Hilton Phuket Test'))&&!s3.some(x=>x.n.includes('Changed')),'Cancel: hotel name not changed');
/* 9. no second list on the left; copy and delete right in the quotation */
ok(await p.evaluate(()=>{const l=document.querySelector('.lr-main>.lr-side');return !l||!l.getClientRects().length;}),'no Costing details list on the left (the quotation is the list)');
const nA=(await st()).length;
const tr9=await p.evaluate(()=>services.findIndex(s=>!s.linked&&!s.groupId&&s.category!=='hotel'&&!/Big Buddha|Hilton/.test(s.name)));
await toRow(tr9);
ok(await p.isVisible(LP+' tr[data-lp-i="'+tr9+'"] [data-hx1-dup]')&&await p.isVisible(LP+' tr[data-lp-i="'+tr9+'"] [data-hx1-del]'),'⧉ copy and 🗑 delete on the item line in the quotation');
await p.click(LP+' tr[data-lp-i="'+tr9+'"] [data-hx1-dup]');await p.waitForTimeout(900);
const nB=(await st()).length;ok(nB===nA+1,'⧉ copy: one more line ('+nA+' → '+nB+')');
const last=await p.evaluate(()=>{let k=-1;services.forEach((s,i)=>{if(!s.linked&&s.category!=='hotel'&&!/Big Buddha|Hilton/.test(s.name))k=i;});return k;});
await toRow(last);await p.click(LP+' tr[data-lp-i="'+last+'"] [data-hx1-del]');await p.waitForTimeout(900);
const nC=(await st()).length;ok(nC===nA,'🗑 delete: back to '+nA+' lines (got '+nC+')');
ok(!(await p.isVisible('#lpEd')),'no extra edit window anywhere');
ok(await noScroll(),'nothing scrolls at the end');
ok(!errs.length,'no page errors '+JSON.stringify(errs).slice(0,200));
console.log(`inline ${W}x${H}: ${P} passed, ${F} failed`);await b.close();})();
