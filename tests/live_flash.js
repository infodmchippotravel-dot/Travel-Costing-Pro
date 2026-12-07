const L=require('./lib');const fb=require('./fbmock');(async()=>{const b=await L.chromium.launch();
for(const vp of [{viewport:{width:1366,height:900}},{...L.devices['iPhone 13']}]){
const ctx=await b.newContext(vp);
await ctx.route(/./,r=>{const u=r.request().url();if(/infodmchippotravel-dot\.github\.io|^data:|^blob:/.test(u))return r.continue();if(/googleapis\.com/.test(u))return r.fallback();return r.abort();});
await fb(ctx);   // Firebase answered by the in-memory mock: nothing reaches the real cloud
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://infodmchippotravel-dot.github.io/Travel-Costing-Pro/?t='+Date.now());await p.waitForTimeout(2500);
await L.signup({p,ctx,errs},'Sunita Verma','98'+Math.floor(Math.random()*9e7+1e7));
await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3000);
await ctx.addInitScript(()=>{window.__log=[];const t0=performance.now();let last='';function tick(){try{const a=document.querySelector('.page.active');const h=document.getElementById('home');const hv=h&&h.classList.contains('active')&&getComputedStyle(h).visibility!=='hidden';const s=(a?a.id:'-')+(hv?'(HOME VISIBLE)':'');if(s!==last){window.__log.push(Math.round(performance.now()-t0)+'ms:'+s);last=s;}}catch(e){}requestAnimationFrame(tick);}requestAnimationFrame(tick);});
await p.reload();await p.waitForTimeout(4000);
const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
await ctx.setOffline(true);await p.waitForTimeout(500);
const note=f?await f.evaluate(()=>{const n=document.getElementById('offlineNote');return n&&!n.hidden?n.textContent.trim().slice(0,60):'none'}):'noframe';
console.log(vp.viewport.width,'refresh on itinerary =>',(await p.evaluate(()=>window.__log)).join('  '),'| iframe offline note:',note,'| errs',JSON.stringify(errs));
await ctx.close();}
console.log('mock docs written (local only):',fb.DOCS.size);await b.close();})();
