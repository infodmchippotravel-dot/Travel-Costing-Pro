/* Costing studio: live quotation on the right (always in sight on 1000px+), View / Edit, ✎ editing from the preview
   (client details, margin, items through the form's own Save change), sync both ways, totals, delete, long list with its own
   scroll, Print / PDF, phones/tablets = Editor | Preview tabs. Every total is worked out here and compared. */
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
const n=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''))||0;
const W=+(process.env.W||1366),H=+(process.env.H||800);
const D=await L.admin(b,{viewport:{width:W,height:H}});const p=D.p;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await L.newCosting(p,'');await p.waitForTimeout(600);
const T=W+': ';
const big=W>=1000;
const one=await p.evaluate(()=>document.documentElement.classList.contains('hx1'));   /* one-screen layout: ✎ in the quotation edits in the form on the left */
const noBox=()=>p.evaluate(()=>{const e=document.getElementById('lpEd');return !e||e.hidden;});
const onLeft=id=>p.evaluate(id=>document.activeElement&&document.activeElement.id===id,id);
const open=async()=>{if(!big)await p.evaluate(()=>window.hxDayPlan&&hxDayPlan.open(null));await p.waitForTimeout(400);};
const add=async()=>{const n0=await p.evaluate(()=>services.length);await p.click('#efAdd');await p.waitForTimeout(900);return (await p.evaluate(()=>services.length))-n0;};
const pp2=async(c,name,a,ra,ch,rc)=>{await open();await p.click(`.efc[data-cat=${c}]`);await p.waitForTimeout(400);await p.fill('#efName',name);await p.dispatchEvent('#efName','input');
  await p.fill('#efA',String(a));await p.fill('#efRA',String(ra));await p.fill('#efC',String(ch));await p.fill('#efRC',String(rc));return add();};
const closeForm=async()=>{await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();window.hxDayPlan&&hxDayPlan.close();});await p.waitForTimeout(300);};
const pv=async()=>{if(!big){await p.click('#cwTabPv');await p.waitForTimeout(500);}};
const edt=async()=>{if(!big){await p.click('#cwTabEd');await p.waitForTimeout(400);}};
const prev=sel=>p.evaluate(s=>{const e=document.querySelector('#livePreview '+s);return e?e.textContent.replace(/\s+/g,' ').trim():null;},sel);

/* 1. left → right */
await p.fill('#personName','Test Family');await p.fill('#sheetDestination','Phuket');
await p.fill('#dashAdults','2');await p.dispatchEvent('#dashAdults','input');await p.fill('#dashChildren','1');await p.dispatchEvent('#dashChildren','input');
await p.fill('#travelDate','2027-03-01');await p.dispatchEvent('#travelDate','change');await p.waitForTimeout(500);
ok(await prev('[data-lp-f="name"] b')==='Test Family'&&await prev('[data-lp-f="dest"] b')==='Phuket'&&/2 Adults · 1 Child/.test(await prev('[data-lp-f="pax"] b')),T+'1. details typed on the left show in the preview');

/* 3. add services through the real form */
ok(await pp2('ctransfer','Airport - Hotel',2,400,1,200)>=1,T+'3. custom transfer added (2×400 + 1×200 = 1000)');
ok(await pp2('cservice','Phi Phi tour',2,1200.5,1,600.25)>=1,T+'3. custom service added (2×1200.50 + 1×600.25 = 3001.25)');
await closeForm();
await pv();
let rows=await p.$$eval('#livePreview tr[data-lp-i]',r=>r.length);
ok(rows===2,T+'3. preview lists both items ('+rows+')');
ok(n(await prev('.lp-sum div:first-child b'))===4001.25,T+'6. preview total cost 4001.25 = 1000 + 3001.25 ('+await prev('.lp-sum div:first-child b')+')');

/* 10. View / Edit */
if(one){   /* one-screen: no View / Edit switch — the quotation is both */
  ok(!await p.isVisible('#lpBar [data-mode="view"]')&&!await p.isVisible('#lpBar [data-mode="edit"]'),T+'10. one mode: no separate View / Edit buttons');
}else{
await p.click('#lpBar [data-mode="view"]');await p.waitForTimeout(200);
ok(await p.$$eval('#livePreview .lp-pen',a=>a.every(x=>!x.getClientRects().length)),T+'10. View mode: no edit icons (clean quotation)');
await p.click('#lpBar [data-mode="edit"]');await p.waitForTimeout(200);
}
ok(await p.$$eval('#livePreview .lp-pen',a=>a.length>0&&a.every(x=>x.getClientRects().length)),T+'10. Edit mode: ✎ on every detail and item');

/* 2. right → left (client name), Cancel puts it back, Save keeps it */
if(one){   /* one-screen: the quotation is the view and the editor — a box opens right at the detail */
  const ie=s=>'#livePreview .hx1-ie [data-src="'+s+'"]';
  await p.click('#livePreview [data-lp-f="name"] b');await p.waitForTimeout(300);
  ok(await p.isVisible(ie('personName'))&&await noBox()&&await p.inputValue(ie('personName'))==='Test Family',T+'2. click Client: a box with the current name opens right in the quotation');
  await p.fill(ie('personName'),'Changed Name');await p.keyboard.press('Escape');await p.waitForTimeout(300);
  ok(await p.inputValue('#personName')==='Test Family'&&!await p.isVisible('#livePreview .hx1-ie'),T+'2. Escape: the old name stays');
  await p.click('#livePreview [data-lp-f="name"] b');await p.waitForTimeout(300);
  await p.fill(ie('personName'),'Sharma Family');await p.keyboard.press('Enter');await p.waitForTimeout(400);
  ok(await p.inputValue('#personName')==='Sharma Family'&&await prev('[data-lp-f="name"] b')==='Sharma Family',T+'2. Enter: new name in the form and the quotation');
  await p.click('#livePreview [data-lp-ed="phone"]');await p.waitForTimeout(300);
  await p.fill(ie('taglineNumber'),'9829012345');await p.keyboard.press('Enter');await p.waitForTimeout(400);
  ok(await p.inputValue('#taglineNumber')==='9829012345'&&/9829012345/.test(await prev('[data-lp-f="phone"] b')),T+'2. phone changed in the quotation');
  await p.click('#livePreview [data-lp-ed="dest"]');await p.waitForTimeout(300);
  await p.fill(ie('sheetDestination'),'Krabi');await p.click('#livePreview .hx1-ie-ok');await p.waitForTimeout(400);
  ok(await p.inputValue('#sheetDestination')==='Krabi',T+'2. destination changed with OK');
  await p.click('#livePreview [data-lp-ed="margin"]');await p.waitForTimeout(300);
  await p.fill(ie('sheetMargin'),'98.75');await p.keyboard.press('Enter');await p.waitForTimeout(500);
  ok(n(await p.inputValue('#sheetMargin'))===98.75&&n(await p.textContent('#sheetFinal'))===4100,T+'7. margin 98.75 in the quotation: final price 4100 = 4001.25 + 98.75 ('+await p.textContent('#sheetFinal')+')');
}else{
await p.click('#livePreview [data-lp-ed="name"]');await p.waitForTimeout(300);
ok(await p.isVisible('#lpEd')&&await p.inputValue('#lpx_personName')==='Test Family',T+'2. ✎ Client opens a small editor with the current name');
await p.fill('#lpx_personName','Changed Name');await p.waitForTimeout(250);
ok(await p.inputValue('#personName')==='Changed Name'&&await prev('[data-lp-f="name"] b')==='Changed Name',T+'2. typing in the preview changes the form on the left and the preview at once');
await p.click('#lpEdCancel');await p.waitForTimeout(300);
ok(await p.inputValue('#personName')==='Test Family'&&!await p.isVisible('#lpEd'),T+'2. Cancel puts the old name back everywhere');
await p.click('#livePreview [data-lp-ed="name"]');await p.waitForTimeout(300);await p.fill('#lpx_personName','Sharma Family');await p.click('#lpEdSave');await p.waitForTimeout(300);
ok(await p.inputValue('#personName')==='Sharma Family'&&await prev('[data-lp-f="name"] b')==='Sharma Family',T+'2. Save keeps the new name (form + preview)');
/* travellers + phone from the preview */
await p.click('#livePreview [data-lp-ed="phone"]');await p.waitForTimeout(300);await p.fill('#lpx_taglineNumber','9829012345');await p.click('#lpEdSave');await p.waitForTimeout(300);
ok(await p.inputValue('#taglineNumber')==='9829012345'&&/9829012345/.test(await prev('[data-lp-f="phone"] b')),T+'2. phone number changed from the preview');
/* the left form changes while the editor is open → the editor shows it */
await p.click('#livePreview [data-lp-ed="dest"]');await p.waitForTimeout(300);
await p.evaluate(()=>{const f=document.getElementById('sheetDestination');f.value='Krabi';f.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForTimeout(250);
ok(await p.inputValue('#lpx_sheetDestination')==='Krabi',T+'2. a change on the left shows in the open editor too');
await p.click('#lpEdSave');await p.waitForTimeout(200);

/* margin from the preview */
await p.click('#livePreview [data-lp-ed="margin"]');await p.waitForTimeout(300);await p.fill('#lpx_sheetMargin','98.75');await p.click('#lpEdSave');await p.waitForTimeout(400);
ok(n(await p.inputValue('#sheetMargin'))===98.75&&n(await p.textContent('#sheetFinal'))===4100,T+'7. margin 98.75 from the preview: final price 4100 = 4001.25 + 98.75 ('+await p.textContent('#sheetFinal')+')');
}

/* 4/5. edit an item from the preview: quantity and price */
if(one){
  const ie=s=>'#livePreview tr.hx1-ier [data-src="'+s+'"]';
  await p.click('#livePreview tr[data-lp-i] [data-lp-item]');await p.waitForTimeout(700);
  ok(await noBox()&&await p.isVisible('#livePreview tr.hx1-ier'),T+'4. click an item: its fields open right under it in the quotation');
  ok(await p.inputValue(ie('efA'))==='2'&&n(await p.inputValue(ie('efRA')))===400,T+'4. it holds its values (2 × 400)');
  await p.fill(ie('efA'),'3');await p.dispatchEvent(ie('efA'),'input');await p.fill(ie('efRA'),'450');await p.dispatchEvent(ie('efRA'),'input');
  await p.click('#livePreview tr.hx1-ier .hx1-ie-ok');await p.waitForTimeout(900);
  const t1=await p.evaluate(()=>services.reduce((a,s)=>a+(typeof lineTotal==='function'?lineTotal(s):s.price),0));
  ok(Math.abs(t1-4551.25)<0.001&&n(await prev('.lp-sum div:first-child b'))===4551.25,T+'6. totals after the change: 3×450 + 1×200 + 3001.25 = 4551.25 ('+t1+')');
  ok(n(await p.textContent('#sheetFinal'))===4650,T+'6. final price 4650 = 4551.25 + 98.75');
  ok(n(await p.textContent('#ebTotal'))>0,T+'6. the total in the top line is filled in');
  /* no separate list on the left: the quotation lines carry ✎ ⧉ 🗑 */
  ok(await p.evaluate(()=>{const s=document.querySelector('.lr-main>.lr-side');return (!s||!s.getClientRects().length)&&!!document.querySelector('#livePreview tr[data-lp-i] [data-hx1-dup]')&&!!document.querySelector('#livePreview tr[data-lp-i] [data-hx1-del]');}),T+'no Costing details list on the left; ⧉ 🗑 sit on the quotation lines');
  await p.click('#livePreview tr[data-lp-i] [data-lp-item]');await p.waitForTimeout(700);
  ok(await p.isVisible('#livePreview tr.hx1-ier')&&!await p.isVisible('#efA')&&await p.isVisible('#hx1IeLock'),T+'while an item is changed, the left form folds to a short note');
  await p.click('#livePreview tr.hx1-ier .hx1-ie-no');await p.waitForTimeout(500);
  ok(!/Save change/.test(await p.textContent('#efAdd'))&&n(await p.textContent('#sheetFinal'))===4650&&await p.isVisible('#efA'),T+'Cancel there: nothing changed, the form is back');
  /* a wrong change is refused with the form's own message */
  await p.click('#livePreview tr[data-lp-i] [data-lp-item]');await p.waitForTimeout(700);
  await p.fill(ie('efA'),'0');await p.dispatchEvent(ie('efA'),'input');await p.fill(ie('efC'),'0');await p.dispatchEvent(ie('efC'),'input');
  await p.click('#livePreview tr.hx1-ier .hx1-ie-ok');await p.waitForTimeout(600);
  const er=await p.textContent('#livePreview tr.hx1-ier .hx1-ie-err');
  ok(/at least 1/.test(er),T+'4. a wrong change (0 people) is refused right there: "'+er+'"');
  await p.click('#livePreview tr.hx1-ier .hx1-ie-no');await p.waitForTimeout(500);
  ok(n(await p.textContent('#sheetFinal'))===4650&&!/Save change/.test(await p.textContent('#efAdd'))&&!await p.isVisible('#livePreview tr.hx1-ier'),T+'4. Cancel: nothing changed, the form is back to Add');
}else if(big){
  await p.click('#livePreview tr[data-lp-i] [data-lp-item]');await p.waitForTimeout(500);
  ok(await p.isVisible('#lpEd')&&await p.isVisible('#lpx_efA')&&/Save change/.test(await p.textContent('#efAdd')),T+'4. ✎ item opens it here and in the form on the left');
  ok(await p.inputValue('#lpx_efA')==='2'&&n(await p.inputValue('#lpx_efRA'))===400,T+'4. the item fields hold its values (2 × 400)');
  await p.fill('#lpx_efA','3');await p.fill('#lpx_efRA','450');await p.waitForTimeout(300);
  ok(await p.inputValue('#efA')==='3'&&n(await p.inputValue('#efRA'))===450,T+'5. the form on the left follows (3 × 450)');
  ok(/1,?550/.test(await p.textContent('#lpEdAmt')),T+'5. item total shown while typing: '+await p.textContent('#lpEdAmt'));
  await p.click('#lpEdSave');await p.waitForTimeout(900);
  ok(!await p.isVisible('#lpEd'),T+'5. Save closes the editor');
  const t1=await p.evaluate(()=>services.reduce((a,s)=>a+(typeof lineTotal==='function'?lineTotal(s):s.price),0));
  ok(Math.abs(t1-4551.25)<0.001&&n(await prev('.lp-sum div:first-child b'))===4551.25,T+'6. totals after the change: 3×450 + 1×200 + 3001.25 = 4551.25 ('+t1+')');
  ok(n(await p.textContent('#sheetFinal'))===4650,T+'6. final price 4650 = 4551.25 + 98.75');
  ok(n(await p.textContent('#lpsFootTot'))===4650,T+'6. the total at the bottom of the preview says 4650 too');
  /* ✏️ Edit in Costing details (right side) opens the same editor right there */
  ok(await p.evaluate(()=>{const b=document.querySelector('#lpsBody .lr-side [data-st-edit]'),s=document.getElementById('lpSide');return !!b&&s.contains(b);}),T+'Costing details with ✏️ ⧉ 🗑️ are in the right panel');
  await p.click('#lpsBody .lr-side [data-st-edit]');await p.waitForTimeout(600);
  ok(await p.isVisible('#lpEd')&&await p.evaluate(()=>document.getElementById('lpSide').contains(document.getElementById('lpEd')))&&/Save change/.test(await p.textContent('#efAdd')),T+'✏️ Edit in Costing details opens the editor on the right');
  await p.click('#lpEdCancel');await p.waitForTimeout(500);
  ok(!await p.isVisible('#lpEd')&&!/Save change/.test(await p.textContent('#efAdd'))&&n(await p.textContent('#sheetFinal'))===4650,T+'Cancel there: nothing changed');
  /* a wrong edit is refused with the form's own message, nothing changes */
  await p.click('#livePreview tr[data-lp-i] [data-lp-item]');await p.waitForTimeout(500);
  await p.fill('#lpx_efA','0');await p.fill('#lpx_efC','0');await p.click('#lpEdSave');await p.waitForTimeout(600);
  const er=await p.textContent('#lpEdErr');
  ok(await p.isVisible('#lpEd')&&/at least 1/.test(er),T+'4. a wrong edit (0 people) is refused: "'+er+'"');
  await p.click('#lpEdCancel');await p.waitForTimeout(500);
  ok(n(await p.textContent('#sheetFinal'))===4650&&!/Save change/.test(await p.textContent('#efAdd')),T+'4. Cancel: nothing changed, the form is back to Add');
}else{
  /* phones / tablets: ✎ item opens the usual edit window in the editor tab */
  await p.click('#livePreview tr[data-lp-i] [data-lp-item]');await p.waitForTimeout(900);
  ok(await p.evaluate(()=>!document.getElementById('dashboard').classList.contains('cw-prev'))&&/Save change/.test(await p.textContent('#efAdd')),T+'4. ✎ item: editor tab opens with the item ready to change');
  await p.fill('#efA','3');await p.fill('#efRA','450');await p.click('#efAdd');await p.waitForTimeout(900);await closeForm();
  ok(n(await p.textContent('#sheetFinal'))===4650,T+'6. final price 4650 after 3×450 (+ 200 + 3001.25 + 98.75)');
  await pv();
  ok(n(await prev('.lp-final b'))===4650,T+'6. preview tab shows 4650');
}

/* 7. delete an item */
await edt();
await p.evaluate(()=>{const i=services.findIndex(s=>/Phi Phi/.test(s.name));document.querySelector('[data-st-del="'+i+'"]').click();});await p.waitForTimeout(700);
await pv();
ok(n(await prev('.lp-sum div:first-child b'))===1550&&n(await p.textContent('#sheetFinal'))===1648.75,T+'7. delete: total 1550, final 1648.75 (preview + form)');

/* 9. many items: the preview scrolls by itself, total stays in sight */
await p.evaluate(()=>{for(let k=0;k<18;k++)services.push({name:'Extra transfer '+k,type:'Transfer',customKind:'transfer',perPerson:true,custom:true,adultPrice:10,adultQty:1,childPrice:0,childQty:0,price:10,date:'2027-03-02',sheet:true});calculate();});
await p.waitForTimeout(700);
ok(n(await p.textContent('#sheetFinal'))===1828.75,T+'6. 18 more items × 10: final 1828.75');
if(one){
  /* 9. long quotation: full-size text, the quotation panel scrolls (no Page buttons) */
  const lq=await p.evaluate(()=>{const b=document.getElementById('lpsBody'),g=document.querySelector('#lpSide .hx1-pg');return {pg:!!(g&&!g.hidden),sc:b.scrollHeight>b.clientHeight+10,ov:getComputedStyle(b).overflowY};});
  ok(!lq.pg&&lq.sc&&lq.ov==='auto',T+'9. long quotation: the panel scrolls, no Page buttons '+JSON.stringify(lq));
  await p.evaluate(()=>{const b=document.getElementById('lpsBody');b.scrollTop=b.scrollHeight;});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>{const b=document.getElementById('lpsBody').getBoundingClientRect(),r=[...document.querySelectorAll('#livePreview .lp-tbl tbody tr')].pop().getBoundingClientRect();return r.bottom<=b.bottom+1&&r.top>=b.top-1;}),T+'9. scrolling the panel shows the last line');
  await p.evaluate(()=>{document.getElementById('lpsBody').scrollTop=0;});
  const nos=await p.evaluate(()=>{const y=(()=>{const g=document.querySelector('#dashboard .lr-grid').getBoundingClientRect(),f=document.querySelector('footer.sitefooter'),fr=f.getBoundingClientRect(),max=document.documentElement.scrollHeight-innerHeight;return scrollY===0&&g.bottom<=innerHeight+0.5&&fr.top>=g.bottom-1&&max<=fr.height*1.25+80})()?0:1;const m=document.querySelector('.lr-main');return {y,m:m.scrollHeight<=m.clientHeight+1,b:true};});
  ok(nos.y===0&&nos.m&&nos.b,T+'8/9. the work fits the first screen (the page goes down only to the footer), no editor scrolling '+JSON.stringify(nos));
  ok(await p.evaluate(()=>{const f=document.getElementById('sheetFinal').getBoundingClientRect(),g=document.querySelector('.lr-grid').getBoundingClientRect();return f.bottom<=innerHeight&&g.bottom<=innerHeight;}),T+'8. the whole workspace and the final price are on the screen');
  /* zoom */
  await p.click('#lpBar [data-z="1"]');await p.waitForTimeout(150);
  ok(await p.textContent('#lpZoomV')==='110%'&&await p.evaluate(()=>document.getElementById('livePreview').style.zoom==='1.1'),T+'zoom in → 110%');
  await p.click('#lpBar [data-z="-1"]');await p.waitForTimeout(150);
  ok(await p.textContent('#lpZoomV')==='100%',T+'zoom back → 100%');
}else if(big){
  const sc=await p.evaluate(()=>{const b=document.getElementById('lpsBody');const s=b.scrollHeight>b.clientHeight+20;b.scrollTop=b.scrollHeight;return {s,top:b.scrollTop>0};});
  ok(sc.s&&sc.top,T+'9. long quotation scrolls inside the preview');
  const ft=await p.evaluate(()=>{const f=document.getElementById('lpsFoot').getBoundingClientRect();return f.top>0&&f.bottom<=innerHeight;});
  ok(ft,T+'9. final price bar stays in sight at the bottom of the preview');
  /* 8. the editor scrolls on its own: the page stays still and the quotation stays fully on screen, on the right */
  const ws=await p.evaluate(()=>{const g=document.querySelector('.lr-grid').getBoundingClientRect(),eb=document.getElementById('easyBar').getBoundingClientRect();return {top:g.top>0,bot:g.bottom<=eb.top+1};});
  ok(ws.top&&ws.bot,T+'8. the workspace fits the screen above the Save bar');
  for(const where of ['middle','end']){
    await p.evaluate(w=>{const m=document.querySelector('.lr-main');m.scrollTop=w==='end'?m.scrollHeight:m.scrollHeight/2;},where);await p.waitForTimeout(300);
    const r=await p.evaluate(()=>{const m=document.querySelector('.lr-main'),s=document.getElementById('lpSide').getBoundingClientRect(),mm=m.getBoundingClientRect();return {own:m.scrollTop>50,page:scrollY,vis:s.top>=0&&s.bottom<=innerHeight+1,right:s.left>=mm.right-1};});
    ok(r.own&&r.vis&&r.right&&r.page<5,T+'8. editor scrolled to the '+where+' (inside the panel, page at '+Math.round(r.page)+'px): quotation still fully in sight on the right');
  }
  await p.evaluate(()=>document.getElementById('sheetTotals').scrollIntoView({block:'end'}));await p.waitForTimeout(300);
  ok(await p.evaluate(()=>scrollY<5&&document.querySelector('.lr-main').scrollTop>50),T+'8. "show Price summary" scrolls only the editor, not the page');
  /* zoom */
  await p.click('#lpBar [data-z="1"]');await p.waitForTimeout(150);
  ok(await p.textContent('#lpZoomV')==='110%'&&await p.evaluate(()=>document.getElementById('livePreview').style.zoom==='1.1'),T+'zoom in → 110%');
  await p.click('#lpBar [data-z="-1"]');await p.waitForTimeout(150);
  ok(await p.textContent('#lpZoomV')==='100%',T+'zoom back → 100%');
}else{
  ok(await p.evaluate(()=>!document.getElementById('lpSide')||!document.getElementById('lpSide').getClientRects().length),T+'no narrow second column on this screen');
  ok(await p.isVisible('#lpCard')&&!await p.isVisible('#detailsCard'),T+'12. Preview tab: only the quotation (editor hidden)');
  await p.click('#cwTabEd');await p.waitForTimeout(400);
  ok(!await p.isVisible('#lpCard')&&await p.isVisible('#detailsCard'),T+'12. Editor tab: the form (preview hidden)');
  await p.click('#cwPrevBtn');await p.waitForTimeout(600);
  ok(await p.isVisible('#lpCard'),T+'12. header Preview button opens the Preview tab');
}
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),T+'12. no sideways scroll');
ok(await p.$$eval('#livePreview',a=>a.length)===1,T+'exactly one preview');

/* 11. Print / PDF from the preview toolbar */
if(big)ok(!await p.isVisible('#lpPrintBtn')&&await p.isVisible('#sheetPreviewBtn'),T+'only one Print / PDF button on big screens');
await p.click(await p.isVisible('#lpPrintBtn')?'#lpPrintBtn':'#sheetPreviewBtn');await p.waitForTimeout(1500);
const pdf=await p.evaluate(()=>{const g=document.getElementById('pdf');return {on:!!(g&&g.classList.contains('active')),txt:g?g.textContent.replace(/\s+/g,' '):''};});
ok(pdf.on&&/1,?828\.75/.test(pdf.txt),T+'11. Print / PDF opens the PDF page with the final price 1,828.75');
ok(!errs.length,T+'no page errors '+JSON.stringify(errs).slice(0,200));
console.log('RESULT',pass,'pass,',fail,'fail');await b.close();process.exit(fail?1:0);})();
