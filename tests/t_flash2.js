const L=require('./lib');(async()=>{const b=await L.chromium.launch();
const INIT=()=>{window.__log=[];const t0=performance.now();let last='';function tick(){try{const a=document.querySelector('.page.active');const h=document.getElementById('home');
const homeSeen=h&&h.classList.contains('active')&&getComputedStyle(h).visibility!=='hidden'&&getComputedStyle(h).display!=='none';
const s=(a?a.id:'-')+(homeSeen?'(HOME VISIBLE)':'');if(s!==last){window.__log.push(Math.round(performance.now()-t0)+'ms:'+s);last=s;}}catch(e){}requestAnimationFrame(tick);}requestAnimationFrame(tick);};
for(const [name,url] of [['now','http://localhost:8765/']])for(const who of ['user','admin'])for(const vp of [{viewport:{width:1366,height:900}},{...L.devices['iPhone 13']}])for(const start of ['itinerary','mylists','settings','dashboard','home']){
const D=await L.fresh(b,vp);const ctx=D.ctx,p=D.p,errs=D.errs;

if(who==='admin'){await L.adminLogin(p);}else await L.signup(D,'Sunita Verma','98'+Math.floor(Math.random()*9e7+1e7));
let extra='';
if(start==='dashboard'){await L.newCosting(p,'Reload Client');await p.waitForTimeout(500);await p.evaluate(()=>loadCosting(savedCostings[0].id));extra=' loaded';}
await p.evaluate(x=>showPage(x),start);await p.waitForTimeout(1500);
await ctx.addInitScript(INIT);await p.reload();await p.waitForTimeout(3500);
const after=await p.evaluate(()=>({cid:typeof currentCostingId!=='undefined'?currentCostingId:'',client:(document.getElementById('ebClient')||document.querySelector('[id*=lient]')||{}).value||''}));
console.log(name,who,vp.viewport.width,'start',start+extra,'=>',(await p.evaluate(()=>window.__log)).join('  '),start==='dashboard'?JSON.stringify(after):'',errs.length?'ERRS '+errs:'');
await ctx.close();}
await b.close();})();
