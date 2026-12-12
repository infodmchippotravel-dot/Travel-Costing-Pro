/* Duplicate button on a costing item: makes one exact copy (with its linked ticket), Undo removes it, totals double */
const {chromium,admin,newCosting}=require('./lib');
(async()=>{const b=await chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
for(const vp of [{width:1536,height:864},{width:1366,height:768},{width:1024,height:768},{width:390,height:844}]){
 const D=await admin(b,{viewport:vp});const p=D.p;await newCosting(p,'Dup Test');
 await p.evaluate(()=>{document.getElementById('travelDate').value='2027-03-01';document.getElementById('travelDate').dispatchEvent(new Event('input',{bubbles:true}));
  services.push({type:'Transfer',name:'Airport - Hotel • SIC',date:'2027-03-01',price:100,sheet:true},
   {type:'Other',name:'Safari World',date:'2027-03-02',price:500,groupId:'gT1',sheet:true},{type:'Ticket',name:'Safari ticket',date:'2027-03-02',perPerson:true,adultPrice:50,adultQty:2,childPrice:0,childQty:0,groupId:'gT1',linked:true,sheet:true});calculate();});
 await p.waitForTimeout(2500);
 const before=await p.evaluate(()=>({n:services.length,t:services.reduce((a,s)=>a+lineTotal(s),0),chips:document.querySelectorAll('#stmtBody tr[data-i]:not(.is-linked)').length}));
 const btn=p.locator('[data-st-dup="1"]:visible').or(p.locator('#livePreview [data-hx1-dup="1"]:visible')).first();
 ok(await btn.isVisible(),vp.width+': Duplicate button visible on each item ('+(await p.locator('[data-st-dup]:visible').count()+await p.locator('#livePreview [data-hx1-dup]:visible').count())+'/'+before.chips+')'+' view: '+(await p.locator('#stmtBody [data-st-dup]:visible').count()?'Items table':await p.locator('#livePreview [data-hx1-dup]:visible').count()?'quotation lines':'day plan'));
 const bb=await btn.boundingBox();const row=await btn.locator('xpath=ancestor::*[self::tr or contains(@class,"dp-it")][1]').boundingBox();
 ok(bb&&row&&bb.x+bb.width<=row.x+row.width+1,vp.width+': button inside the item row');
 await btn.click();await p.waitForTimeout(700);
 const after=await p.evaluate(()=>({n:services.length,t:services.reduce((a,s)=>a+lineTotal(s),0),chips:document.querySelectorAll('#stmtBody tr[data-i]:not(.is-linked)').length,
  g:[...new Set(services.filter(s=>s.name==='Safari World'||s.name==='Safari ticket').map(s=>s.groupId))].length,
  editing:document.getElementById('entryForm').classList.contains('is-editing'),toast:[...document.querySelectorAll('#toastRegion .toast')].map(t=>t.textContent).filter(x=>/Copy added/.test(x)).join('|')}));
 ok(after.n===before.n+2,vp.width+': item + its linked ticket copied ('+before.n+' -> '+after.n+')');
 ok(after.chips===before.chips+1,vp.width+': one new row in the Items list');
 ok(Math.abs(after.t-before.t-600)<0.01,vp.width+': total went up by exactly that item (+600: '+before.t+' -> '+after.t+')');
 ok(after.g===2,vp.width+': the copy has its own group (editing one will not change the other)');
 ok(!after.editing,vp.width+': clicking Duplicate did not open Edit');
 ok(/Copy added: Safari World/.test(after.toast),vp.width+': message shown: '+after.toast.slice(0,60));
 await p.locator('#toastRegion .toast-action').last().click();await p.waitForTimeout(600);
 const undo=await p.evaluate(()=>({n:services.length,t:services.reduce((a,s)=>a+lineTotal(s),0)}));
 ok(undo.n===before.n&&Math.abs(undo.t-before.t)<0.01,vp.width+': Undo removes the copy');
 /* edit and delete still work */
 if(await p.locator('[data-st-edit="0"]:visible').count())await p.locator('[data-st-edit="0"]:visible').first().click();else if(await p.locator('#livePreview tr[data-lp-i="0"] [data-lp-item]:visible').count())await p.locator('#livePreview tr[data-lp-i="0"] [data-lp-item]').first().click();else await p.locator('#dpDays .dp-it[data-dp-i="0"] .dp-nm').click();await p.waitForTimeout(600);
 ok(await p.evaluate(()=>document.getElementById('entryForm').classList.contains('is-editing')),vp.width+': Edit still works');
 await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();if(window.hxDayPlan)hxDayPlan.close();});await p.waitForTimeout(400);
 await p.locator('[data-st-del="0"]:visible').or(p.locator('#livePreview [data-hx1-del="0"]:visible')).first().click();await p.waitForTimeout(500);
 ok(await p.evaluate(()=>services.length)===before.n-1,vp.width+': Delete still works');
 await p.screenshot({path:'dup_'+vp.width+'.png'});
 ok(D.errs.length===0,vp.width+': no page errors '+D.errs.join(' | '));
 await D.ctx.close();}
console.log('RESULT '+pass+' pass, '+fail+' fail');await b.close();})();
