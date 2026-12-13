// Costing Sheet and Create Itinerary look the same: one slim header bar in the same place, same size; the itinerary's buttons work. Prints OK/BAD lines.
const L=require('./lib');
const want=(l,ok,info)=>console.log((ok?'OK  ':'BAD ')+l+(ok?'':'  '+(info||'')));
(async()=>{const b=await L.chromium.launch();
for(const vp of [[1366,900],[768,1024],[390,844]]){const W=' @'+vp[0];
 const D=await L.admin(b,{viewport:{width:vp[0],height:vp[1]}});const p=D.p;
 const box=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.top,r.left,r.width,r.height].map(Math.round).join();},s);
 await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(1600);const hc=await box('#dashboard>.page-header');const one=await p.evaluate(()=>document.documentElement.classList.contains('hx1'));const tb=await box('header.topbar');
 await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);const hi=await box('#itinerary>.page-header');
 /* the costing header also carries number · Draft/Saved · auto-save and a Preview button (premium workspace), so it may be wider/taller; it must start at the same height and, on laptops, stay about as slim */
 {const c=hc.split(',').map(Number),i=hi.split(',').map(Number);
  if(one){ /* one-screen costing: the site menu stays in the top line; the costing line sits right under it, full width and slim; the itinerary keeps its own */
   {const m=tb.split(',').map(Number);want('one-screen costing: costing line sits right under the site menu'+W,Math.abs(c[0]-(m[0]+m[3]))<=2&&c[2]>=m[2]-2&&c[3]<=60,hc+' vs '+tb);}
  }else{
  want('header bar starts at the same place'+W,c[0]===i[0],hc+' vs '+hi);
  if(vp[0]>=1000)want('header about the same height on laptops'+W,Math.abs(c[3]-i[3])<=8,hc+' vs '+hi);}}
 want('no welcome text or step strip'+W,await p.evaluate(()=>!document.getElementById('itinSteps').offsetParent&&!document.querySelector('#itinerary .ph-sub').offsetParent));
 want('title still there for screen readers'+W,await p.evaluate(()=>document.getElementById('itinTitle').textContent.trim()==='Create Itinerary'));
 const nb=await p.evaluate(()=>!!document.getElementById('itinNewBtn').offsetParent),cb=await p.evaluate(()=>{showPage('dashboard');const v=!!document.getElementById('newCostingBtn').offsetParent;showPage('itinerary',document.getElementById('navItinerary'));return v;});
 await p.waitForTimeout(800);
 want('"Create New" button shown like the costing'+W,nb===cb,nb+' vs '+cb);
 if(nb){const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));await f.fill('#cn','Same Test');await f.dispatchEvent('#cn','input');await p.waitForTimeout(400);
  await p.click('#itinNewBtn');await p.waitForTimeout(1000);
  want('Create New Itinerary: empty form, old one kept'+W,await f.evaluate(()=>document.getElementById('cn').value==='')&&await p.evaluate(()=>Object.keys(localStorage).some(k=>/^tv\./.test(k)&&(localStorage.getItem(k)||'').includes('Same Test'))));}
 want('no sideways scroll'+W,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 want('no page errors'+W,D.errs.length===0,JSON.stringify(D.errs));
 await D.ctx.close();}
await b.close();})();
