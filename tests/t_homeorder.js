/* Overview (home): the 5 newest costings and itineraries are shown in number order 1, 2, 3 (never 8, 7, 6) */
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
for(const w of [1366,390]){
 const D=await L.admin(b,{viewport:{width:w,height:900}});const p=D.p;
 await p.evaluate(()=>{const now=Date.now(),day=864e5;
  const cs=[1,2,3,4,5,6,7,8].map(k=>({id:'hc'+k,costingNumber:'COST-00'+k,name:'Client '+k,date:'2027-01-0'+k,currency:'THB',services:[],createdAt:new Date(now-(20-k)*day).toISOString(),updatedAt:new Date(now-(20-k)*day).toISOString()}));
  localStorage.setItem('travelSavedCostings',JSON.stringify(cs));
  const key=localStorage.getItem('travelCurrentUserKey');
  const vs=[1,2,3,4,5,6,7].map(k=>({id:'hv'+k,no:'HT-000'+k,client:'Guest '+k,start:'2027-02-0'+k,days:[{}],created:new Date(now-(20-k)*day).toISOString(),updated:new Date(now-(20-k)*day).toISOString(),createdBy:{key:key}}));
  localStorage.setItem('tv.saved.v1',JSON.stringify(vs));});
 await p.reload();await p.waitForTimeout(3000);await p.evaluate(()=>showPage('home'));await p.waitForTimeout(2000);
 const r=await p.evaluate(()=>({c:[...document.querySelectorAll('#homeRecent tr')].map(t=>(t.querySelector('.cost-no')||{}).textContent).filter(Boolean),
   v:[...document.querySelectorAll('#homeItinRecent tr')].map(t=>(t.textContent.match(/HT-\d+/)||[''])[0]).filter(Boolean)}));
 ok(r.c.join(' ')==='COST-004 COST-005 COST-006 COST-007 COST-008',w+': costings in number order, newest 5: '+r.c.join(' '));
 ok(r.v.join(' ')==='HT-0003 HT-0004 HT-0005 HT-0006 HT-0007',w+': itineraries in number order, newest 5: '+r.v.join(' '));
 ok(D.errs.length===0,w+': no page errors '+D.errs.join(' | '));
 await D.ctx.close();}
console.log('RESULT '+pass+' pass, '+fail+' fail');await b.close();})();
