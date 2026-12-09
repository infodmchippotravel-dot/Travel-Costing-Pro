// My Costing & Itinerary: the Costings / Itineraries buttons are tabs — one list at a time. Prints OK/BAD lines.
const L=require('./lib');
const want=(l,ok,info)=>console.log((ok?'OK  ':'BAD ')+l+(ok?'':'  '+(info||'')));
(async()=>{const b=await L.chromium.launch();
for(const vp of [[1536,864],[390,844]]){const W=' @'+vp[0];
 const D=await L.admin(b,{viewport:{width:vp[0],height:vp[1]}});const p=D.p;
 await L.newCosting(p,'Tab Test');
 await p.evaluate(()=>{const k=localStorage.getItem('travelCurrentUserKey');localStorage.setItem('tv.saved.v1',JSON.stringify([{id:'a',no:'HT-0001',client:'tab client',start:'2027-01-05',adults:2,kids:0,days:[{title:'A'}],created:new Date().toISOString(),updated:new Date().toISOString(),createdBy:{key:k,name:'Admin',role:'admin'}}]));});
 const vis=()=>p.evaluate(()=>[!!document.getElementById('mlCostCol').offsetParent,!!document.getElementById('mlItinCol').offsetParent,document.querySelector('[data-ml-jump="mlCostCol"]').getAttribute('aria-pressed'),document.querySelector('[data-ml-jump="mlItinCol"]').getAttribute('aria-pressed')].join());
 await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(700);
 want('opens on Costings only'+W,await vis()==='true,false,true,false',await vis());
 await p.click('[data-ml-jump="mlItinCol"]');await p.waitForTimeout(300);
 want('Itineraries button: itineraries only'+W,await vis()==='false,true,false,true',await vis());
 want('the itinerary is listed'+W,await p.evaluate(()=>/TAB CLIENT/.test(document.getElementById('mlItinList').innerText)));
 await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(300);await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(500);
 want('comes back on the same tab'+W,await vis()==='false,true,false,true',await vis());
 await p.click('[data-ml-jump="mlCostCol"]');await p.waitForTimeout(300);
 want('Costings button: costings only'+W,await vis()==='true,false,true,false',await vis());
 await p.evaluate(()=>{showPage('home');homeSavedItineraries();});await p.waitForTimeout(700);
 want('Overview "saved itineraries" opens the Itineraries tab'+W,await vis()==='false,true,false,true',await vis());
 await p.evaluate(()=>showPage('saved'));await p.waitForTimeout(500);
 want('"My costings" opens the Costings tab'+W,await vis()==='true,false,true,false',await vis());
 want('no sideways scroll'+W,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 want('no page errors'+W,D.errs.length===0,JSON.stringify(D.errs));
 await D.ctx.close();}
await b.close();})();
