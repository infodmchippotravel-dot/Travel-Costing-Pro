/* Full practical costing: client details, hotel, transfers, services through the real form; edit, delete, duplicate;
   every total is worked out here independently and compared with the Items list, Price details, the Live preview and the PDF. */
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
const W=+(process.env.W||1536);
const D=await L.admin(b,{viewport:{width:W,height:900}});const p=D.p;await L.newCosting(p,'');await p.waitForTimeout(600);
const n=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''))||0;
await p.fill('#personName','Test Family');await p.fill('#taglineNumber','9829012345');await p.fill('#sheetDestination','Phuket');
await p.fill('#dashAdults','2');await p.dispatchEvent('#dashAdults','change');await p.fill('#dashChildren','1');await p.dispatchEvent('#dashChildren','change');
await p.fill('#travelDate','2027-03-01');await p.dispatchEvent('#travelDate','change');await p.fill('#sheetNights','4');await p.dispatchEvent('#sheetNights','input');await p.waitForTimeout(800);
const open=async()=>{if(W<1200)await p.evaluate(()=>window.hxDayPlan&&hxDayPlan.open(null));await p.waitForTimeout(400);};
const cat=async c=>{await open();await p.click(`.efc[data-cat=${c}]`);await p.waitForTimeout(400);};
const add=async()=>{const n0=await p.evaluate(()=>services.length);await p.click('#efAdd');await p.waitForTimeout(900);return (await p.evaluate(()=>services.length))-n0;};
const nm=async(c,name)=>{await cat(c);await p.fill('#efName',name);await p.dispatchEvent('#efName','input');await p.waitForTimeout(300);};
const pp2=async(c,name,a,ra,ch,rc)=>{await nm(c,name);await p.fill('#efA',String(a));await p.fill('#efRA',String(ra));await p.fill('#efC',String(ch));await p.fill('#efRC',String(rc));return add();};
const qty=async(c,name,q,r)=>{await nm(c,name);await p.fill('#efQty',String(q));await p.fill('#efRA',String(r));return add();};
/* hotel: 2 adults double 4000 each (whole stay) + 1 child with bed 1500 = 9500 */
await cat('hotel');await p.fill('#efName','Phuket Hotel A');await p.fill('#efNts','4');await p.dispatchEvent('#efNts','input');
await p.fill('#efHA','2');await p.fill('#efHAR','4000');await p.fill('#efHCB','1');await p.fill('#efHCBR','1500');
ok(await add()>=1,'hotel added');
ok(await pp2('ctransfer','Phuket Airport - Hotel A',2,400,1,200)>=1,'custom transfer added (2 × 400 + 1 × 200 = 1000)');
ok(await pp2('cservice','Phi Phi Island tour',2,1200.5,1,600.25)>=1,'custom service added (2 × 1200.50 + 1 × 600.25 = 3001.25)');
ok(await qty('other','Dinner cruise',2,99.99)>=1,'other item added (2 × 99.99)');
/* a negative price must not be taken */
const neg=await pp2('cservice','Wrong price',1,-500,0,0);
const negLine=await p.evaluate(()=>services.find(s=>/Wrong price/.test(s.name)));
const negMsg=await p.evaluate(()=>[...document.querySelectorAll('#toastRegion .toast')].map(t=>t.textContent).filter(t=>/negative/.test(t)).join(''));
ok((!negLine||(negLine.price===0&&negLine.adultPrice===0))&&/negative/.test(negMsg),'a minus price becomes 0 and the person is told: '+negMsg.slice(0,80));
if(negLine){await p.evaluate(()=>{const i=services.findIndex(s=>/Wrong price/.test(s.name));if(i>=0){services.splice(i,1);calculate();}});}
await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();window.hxDayPlan&&hxDayPlan.close();});await p.waitForTimeout(300);
/* edit: Phi Phi child 1 -> 0 */
await p.evaluate(()=>{const i=services.findIndex(s=>/Phi Phi/.test(s.name));document.querySelector('[data-st-edit="'+i+'"]').click();});await p.waitForTimeout(700);
ok(await p.inputValue('#efA')==='2'&&n(await p.inputValue('#efRA'))===1200.5&&await p.inputValue('#efC')==='1'&&n(await p.inputValue('#efRC'))===600.25,'Edit loads the saved values into the form');
await p.fill('#efC','0');await p.click('#efAdd');await p.waitForTimeout(900);
/* delete the cruise (Undo toast appears) */
await p.evaluate(()=>{const i=services.findIndex(s=>/Dinner cruise/.test(s.name));document.querySelector('[data-st-del="'+i+'"]').click();});await p.waitForTimeout(600);
/* duplicate the transfer */
await p.evaluate(()=>{const i=services.findIndex(s=>/Airport - Hotel A/.test(s.name));document.querySelector('[data-st-dup="'+i+'"]').click();});await p.waitForTimeout(700);
const EXP=9500+1000+2*1200.5+1000;   // 13901
const st=await p.evaluate(()=>({lines:services.map(s=>s.name+'='+lineTotal(s)),sum:services.reduce((a,s)=>a+lineTotal(s),0),
  rows:[...document.querySelectorAll('#stmtBody tr[data-i]')].map(r=>(r.querySelector('.c-amt b')||r.querySelector('.c-amt')).textContent),
  lr:(document.getElementById('lrTot')||{}).textContent,tot:document.getElementById('total').textContent,
  grand:(document.querySelector('#totBody .tot-grand td')||{}).textContent}));
console.log('  lines: '+st.lines.join(' | '));
ok(Math.abs(st.sum-EXP)<0.001,'sum of the lines = '+EXP+' (got '+st.sum+')');
ok(Math.abs(st.rows.reduce((a,x)=>a+n(x),0)-EXP)<0.001,'Items list rows add up to '+EXP);
ok(Math.abs(n(st.tot)-EXP)<0.001&&Math.abs(n(st.grand)-EXP)<0.001,'Total and Price details total = '+EXP+' ('+st.tot+' / '+st.grand+')');
/* margin 99 -> 14000 */
await p.evaluate(()=>{const m=document.getElementById('sheetMargin');m.value='99';m.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForTimeout(500);
const fin=await p.evaluate(()=>document.getElementById('sheetFinal').textContent);
ok(Math.abs(n(fin)-(EXP+99))<0.001,'final price = cost + margin = '+(EXP+99)+' ('+fin+')');
const pp=await p.evaluate(()=>document.getElementById('sheetPerPerson').textContent);
ok(!/NaN|Infinity/.test(pp)&&n(pp)>0,'per person shown: '+pp);
/* live preview */
if(W>=1200)await p.click('#lrTabPrev');else await p.evaluate(()=>{document.getElementById('lpCard').open=true;});
await p.waitForTimeout(600);
const pv=await p.evaluate(()=>{const lp=document.getElementById('livePreview');const r=lp.getBoundingClientRect();return {txt:lp.innerText,vis:r.width>0&&r.height>0,
  rows:[...lp.querySelectorAll('.lp-tbl tbody tr')].length,last:[...lp.querySelectorAll('.lp-tbl tbody tr td:last-child')].map(t=>t.textContent),
  cost:(([...lp.querySelectorAll('.lp-sum div')].find(d=>/Total cost/.test(d.textContent))||{}).textContent||''),fin:(lp.querySelector('.lp-final b')||{}).textContent,
  state:(lp.querySelector('.lp-state')||{}).textContent,over:lp.scrollWidth>lp.clientWidth+1};});
const nRows=await p.evaluate(()=>document.querySelectorAll('#stmtBody tr[data-i]').length);
ok(pv.vis,'Live preview is visible');
ok(pv.rows===nRows,'preview has every line of the Items list ('+pv.rows+'/'+nRows+')');
ok(Math.abs(pv.last.reduce((a,x)=>a+n(x),0)-EXP)<0.001,'preview line totals add up to '+EXP);
ok(Math.abs(n(pv.cost.replace('Total cost',''))-EXP)<0.001,'preview total cost '+pv.cost);
ok(Math.abs(n(pv.fin)-(EXP+99))<0.001,'preview final price '+pv.fin);
ok(/Test Family/.test(pv.txt)&&/Phuket/.test(pv.txt)&&/1 Mar 2027/.test(pv.txt)&&/4 Nights/.test(pv.txt)&&/2 Adults · 1 Child/.test(pv.txt)&&/9829012345/.test(pv.txt),'preview shows client, phone, destination, date, nights, travellers');
ok(/Complete/.test(pv.state),'preview says complete: '+pv.state.trim());
ok(!/NaN|Infinity|undefined/.test(pv.txt),'no NaN / Infinity / undefined in the preview');
ok(!pv.over,'preview fits its box (no sideways scroll)');
/* the preview follows a change at once */
const setName=v=>p.evaluate(v=>{const f=document.getElementById('personName');f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));},v);
await setName('Test Family Two');await p.waitForTimeout(400);
ok(await p.evaluate(()=>/Test Family Two/.test(document.getElementById('livePreview').innerText)),'preview updates when the client name changes');
await setName('');await p.waitForTimeout(400);
ok(await p.evaluate(()=>/Draft/.test(document.getElementById('livePreview').innerText)),'without a client name the preview says Draft (not shown as final)');
await setName('Test Family');await p.waitForTimeout(300);
/* PDF total = final price */
await p.evaluate(()=>showPage('pdf'));await p.waitForTimeout(1500);
const pdf=await p.evaluate(()=>{const a=document.querySelector('#pdf .pdf-area');return a?a.innerText:'';});
ok(/14,000/.test(pdf),'PDF total package cost shows 14,000');
ok(!/NaN|Infinity|undefined/.test(pdf),'no NaN / Infinity / undefined in the PDF');
ok(await p.evaluate(()=>!document.querySelector('#pdf #livePreview,#pdf .lr-tabs')),'preview is not inside the PDF');
const printHidden=await p.evaluate(()=>{const s=[...document.styleSheets].find(x=>x.ownerNode&&x.ownerNode.id==='livePreviewCss');return !!s&&/print/.test([...s.cssRules].map(r=>r.cssText).join(' '));});
ok(printHidden,'preview is hidden when printing');
ok(D.errs.length===0,'no page errors '+D.errs.join(' | '));
console.log('RESULT '+pass+' pass, '+fail+' fail');await b.close();})();
