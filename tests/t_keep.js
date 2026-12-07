const L=require('./lib');(async()=>{const b=await L.chromium.launch();
for(const url of [(process.env.OLD_URL||'http://localhost:8770')+'/','http://localhost:8765/']){
const out=[];
for(const mode of ['draft','typedClient','itinDraft']){
const D=await L.fresh(b,{viewport:{width:1366,height:900}});const p=D.p;
if(url.includes(process.env.OLD_URL||'8770')){await p.goto(url);await p.waitForTimeout(1500);await p.evaluate(()=>{const c=document.getElementById('cacheConsent');if(c)c.remove();});}
await L.signup(D,'Sunita Verma','98'+Math.floor(Math.random()*9e7+1e7));
if(mode==='draft'||mode==='typedClient'){
 await p.evaluate(()=>{showPage('dashboard');const f=document.getElementById('personName');f.value='Unsaved Rahul';f.dispatchEvent(new Event('input',{bubbles:true}));const d=document.getElementById('travelDate');d.value='2026-12-21';d.dispatchEvent(new Event('input',{bubbles:true}));});
 if(mode==='draft'){await p.evaluate(()=>{services.push({name:'Airport to Hotel • Car',price:1200,type:'Other'});if(window.calculate)calculate();});}
 await p.waitForTimeout(1500);
}else{
 await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);
 const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));await f.fill('[data-f="client"]','Itin Unsaved');await f.locator('[data-f="client"]').blur();await p.waitForTimeout(1500);
}
await p.reload();await p.waitForTimeout(4500);
const r=await p.evaluate(()=>({page:document.querySelector('.page.active').id,client:(document.getElementById('personName')||{}).value,services:typeof services!=='undefined'?services.length:-1}));
if(mode==='itinDraft'){const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));r.itinClient=f?await f.evaluate(()=>(document.querySelector('[data-f="client"]')||{}).value):'noframe';}
out.push(mode+' '+JSON.stringify(r)+(D.errs.length?' ERRS '+D.errs:''));await D.ctx.close();}
console.log(url.includes(process.env.OLD_URL||'8770')?'old':'now','\n  '+out.join('\n  '));}
await b.close();})();
