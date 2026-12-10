// My Costing & Itinerary order: newest on top, highest number first (9, 8, 7 … 1); NEW marks the last 5 days. Prints OK/BAD lines.
const L=require('./lib');
const want=(l,ok,info)=>console.log((ok?'OK  ':'BAD ')+l+(ok?'':'  '+(info||'')));
(async()=>{const b=await L.chromium.launch();
for(const vp of [[1536,864],[390,844]]){const W=' @'+vp[0];
 const D=await L.admin(b,{viewport:{width:vp[0],height:vp[1]}});const p=D.p;
 for(const n of ['One','Two','Three','Four','Five'])await L.newCosting(p,n);
 // COST-001..003 made 20 days ago, COST-004 and 005 made now
 await p.evaluate(()=>{const old=new Date(Date.now()-20*86400000).toISOString();savedCostings.forEach(c=>{if(/00[123]$/.test(c.costingNumber))c.createdAt=old;});
  const k=localStorage.getItem('travelCurrentUserKey'),now=new Date().toISOString(),old2=new Date(Date.now()-30*86400000).toISOString();
  const mk=(id,no,c,cr)=>({id,no,client:c,start:'2027-01-05',adults:2,kids:0,days:[{title:'A'}],created:cr,updated:cr,createdBy:{key:k,name:'Admin',role:'admin'}});
  localStorage.setItem('tv.saved.v1',JSON.stringify([mk('a','HT-0003','c3',old2),mk('b','HT-0001','c1',old2),mk('c','HT-0004','c4',now),mk('d','HT-0002','c2',old2)]));
  showPage('mylists');if(window.renderMyLists)renderMyLists();});
 await p.waitForTimeout(800);
 const r=await p.evaluate(()=>({c:[...document.querySelectorAll('#mlCostList .ml-row')].map(x=>x.querySelector('.cost-no').textContent+(x.querySelector('.ml-fresh')?'*':'')).join(),
   i:[...document.querySelectorAll('#mlItinList .ml-row')].map(x=>x.querySelector('.cost-no').textContent+(x.querySelector('.ml-fresh')?'*':'')).join()}));
 want('costings: newest on top 5 4 3 2 1'+W,r.c==='COST-005*,COST-004*,COST-003,COST-002,COST-001',r.c);
 want('itineraries: newest on top 4 3 2 1'+W,r.i==='HT-0004*,HT-0003,HT-0002,HT-0001',r.i);
 want('no page errors'+W,D.errs.length===0,JSON.stringify(D.errs));
 await D.ctx.close();}
await b.close();})();
